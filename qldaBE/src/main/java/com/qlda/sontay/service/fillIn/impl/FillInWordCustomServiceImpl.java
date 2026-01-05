package com.qlda.sontay.service.fillIn.impl;

import com.qlda.sontay.service.fillIn.IFillInCustomService;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.experimental.NonFinal;
import lombok.extern.slf4j.Slf4j;
import org.apache.poi.xwpf.usermodel.*;
import org.openxmlformats.schemas.wordprocessingml.x2006.main.CTPPr;
import org.springframework.stereotype.Service;

@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@Slf4j(topic = "WORD-SERVICE")
@Service
public class FillInWordCustomServiceImpl implements IFillInCustomService {

    @NonFinal
    public static final String DOCX_EXTENSION = "docx";

    // Marker format
    private static final String MARKER_PREFIX = "FIELD:";

    // Hidden formatting properties
    private static final int HIDDEN_FONT_SIZE = 1;
    private static final String HIDDEN_FONT_COLOR = "FFFFFF";

    private enum FillMode {
        FIRST_TIME,
        UPDATE,
        HYBRID,
    }

    // Helper classes
    private static class ParagraphTextInfo {

        String fullText;
        List<RunTextInfo> runInfos;

        ParagraphTextInfo() {
            this.fullText = "";
            this.runInfos = new ArrayList<>();
        }
    }

    private static class RunTextInfo {

        XWPFRun run;
        String text;
        int globalStart;
        int globalEnd;

        RunTextInfo(XWPFRun run, String text, int start, int end) {
            this.run = run;
            this.text = text;
            this.globalStart = start;
            this.globalEnd = end;
        }
    }

    private static class PlaceholderReplacement {

        int startIndex;
        int endIndex;
        String newValue;
        String placeholderKey;

        PlaceholderReplacement(int start, int end, String value, String placeholderKey) {
            this.startIndex = start;
            this.endIndex = end;
            this.newValue = value;
            this.placeholderKey = placeholderKey;
        }
    }

    private static class TextSegment {

        String text;
        String placeholderKey;

        TextSegment(String text, String placeholderKey) {
            this.text = text;
            this.placeholderKey = placeholderKey;
        }
    }

    private static class FieldUpdateInfo {

        String oldValue;
        String newValue;
        XWPFRun sourceRun;

        FieldUpdateInfo(String oldValue, String newValue, XWPFRun sourceRun) {
            this.oldValue = oldValue;
            this.newValue = newValue;
            this.sourceRun = sourceRun;
        }
    }

    private static class RunInfo {

        XWPFRun run;
        String runText;
        int globalStart;
        int globalEnd;
        int localStart;
        int localEnd;

        RunInfo(XWPFRun run, String runText, int globalStart, int globalEnd, int localStart, int localEnd) {
            this.run = run;
            this.runText = runText;
            this.globalStart = globalStart;
            this.globalEnd = globalEnd;
            this.localStart = localStart;
            this.localEnd = localEnd;
        }
    }

    @Override
    public byte[] fillTemplateWithFormatting(InputStream inputStream, Map<String, Object> formData) throws IOException {
        return fillTemplateWithFormatting(inputStream, formData, FillMode.FIRST_TIME);
    }

    public byte[] fillTemplateWithFormatting(InputStream inputStream, Map<String, Object> formData, FillMode mode) throws IOException {
        try (XWPFDocument document = new XWPFDocument(inputStream); ByteArrayOutputStream outputStream = new ByteArrayOutputStream()) {
            replaceTextInDocument(document, formData, mode);
            document.write(outputStream);
            return outputStream.toByteArray();
        }
    }

    public byte[] updateFilledDocument(InputStream inputStream, Map<String, Object> newFormData) throws IOException {
        return fillTemplateWithFormatting(inputStream, newFormData, FillMode.UPDATE);
    }

    /**
     * Hybrid Fill: Kết hợp cả FIRST_TIME và UPDATE
     */
    public byte[] fillTemplateHybrid(InputStream inputStream, Map<String, Object> formData) throws IOException {
        return fillTemplateWithFormatting(inputStream, formData, FillMode.HYBRID);
    }

    public Set<String> getAllFieldNames(InputStream inputStream) throws IOException {
        Set<String> fieldNames = new HashSet<>();
        try (XWPFDocument document = new XWPFDocument(inputStream)) {
            // Process paragraphs
            for (XWPFParagraph paragraph : document.getParagraphs()) {
                collectFieldNamesFromParagraph(paragraph, fieldNames);
            }

            // Process tables
            for (XWPFTable table : document.getTables()) {
                for (XWPFTableRow row : table.getRows()) {
                    for (XWPFTableCell cell : row.getTableCells()) {
                        for (XWPFParagraph paragraph : cell.getParagraphs()) {
                            collectFieldNamesFromParagraph(paragraph, fieldNames);
                        }
                    }
                }
            }

            // Process headers & footers
            for (XWPFHeader header : document.getHeaderList()) {
                for (XWPFParagraph paragraph : header.getParagraphs()) {
                    collectFieldNamesFromParagraph(paragraph, fieldNames);
                }
                for (XWPFTable table : header.getTables()) {
                    for (XWPFTableRow row : table.getRows()) {
                        for (XWPFTableCell cell : row.getTableCells()) {
                            for (XWPFParagraph paragraph : cell.getParagraphs()) {
                                collectFieldNamesFromParagraph(paragraph, fieldNames);
                            }
                        }
                    }
                }
            }

            for (XWPFFooter footer : document.getFooterList()) {
                for (XWPFParagraph paragraph : footer.getParagraphs()) {
                    collectFieldNamesFromParagraph(paragraph, fieldNames);
                }
                for (XWPFTable table : footer.getTables()) {
                    for (XWPFTableRow row : table.getRows()) {
                        for (XWPFTableCell cell : row.getTableCells()) {
                            for (XWPFParagraph paragraph : cell.getParagraphs()) {
                                collectFieldNamesFromParagraph(paragraph, fieldNames);
                            }
                        }
                    }
                }
            }
        }
        return fieldNames;
    }

    public boolean isDocumentPreFilled(InputStream inputStream) throws IOException {
        try (XWPFDocument document = new XWPFDocument(inputStream)) {
            for (XWPFParagraph paragraph : document.getParagraphs()) {
                for (XWPFRun run : paragraph.getRuns()) {
                    if (isMarkerRun(run.getText(0))) {
                        return true;
                    }
                }
            }
        }
        return false;
    }

    private void collectFieldNamesFromParagraph(XWPFParagraph paragraph, Set<String> fieldNames) {
        for (XWPFRun run : paragraph.getRuns()) {
            String runText = run.getText(0);
            if (runText != null && isMarkerRun(runText)) {
                String fieldName = extractFieldNameFromMarker(runText);
                if (fieldName != null) {
                    fieldNames.add(fieldName);
                }
            }
        }
    }

    private void replaceTextInDocument(XWPFDocument document, Map<String, Object> formData, FillMode mode) {
        for (XWPFParagraph paragraph : document.getParagraphs()) {
            processParagraphWithMode(paragraph, formData, mode);
        }

        for (XWPFTable table : document.getTables()) {
            for (XWPFTableRow row : table.getRows()) {
                for (XWPFTableCell cell : row.getTableCells()) {
                    for (XWPFParagraph paragraph : cell.getParagraphs()) {
                        processParagraphWithMode(paragraph, formData, mode);
                    }
                }
            }
        }

        processHeadersAndFooters(document, formData, mode);
    }

    /**
     * Xử lý paragraph với mode tương ứng
     */
    private void processParagraphWithMode(XWPFParagraph paragraph, Map<String, Object> formData, FillMode mode) {
        switch (mode) {
            case FIRST_TIME:
                fillFirstTimePreserveFormatting(paragraph, formData);
                break;
            case UPDATE:
                fillUpdatePreserveAllRuns(paragraph, formData);
                break;
            case HYBRID:
                fillHybridMode(paragraph, formData);
                break;
            default:
                log.warn("Unknown fill mode: {}, using FIRST_TIME as default", mode);
                fillFirstTimePreserveFormatting(paragraph, formData);
        }
    }

    /**
     * Hybrid Fill với RUN SPLITTING
     */
    private void fillHybridMode(XWPFParagraph paragraph, Map<String, Object> formData) {
        log.debug("Starting HYBRID fill mode with RUN SPLITTING");

        // Bước 1: Tạo bản sao của formData
        Map<String, Object> formDataCopy = new HashMap<>(formData);

        // Bước 2: Xử lý UPDATE cho tất cả fields có marker
        Set<String> processedFields = processUpdateForAllMarkers(paragraph, formDataCopy);

        // Bước 3: Loại bỏ các fields đã xử lý khỏi formData cho FIRST_TIME
        for (String processedField : processedFields) {
            formDataCopy.remove(processedField);
        }

        log.debug("After UPDATE - Remaining for FIRST_TIME: {}", formDataCopy.keySet());

        // Bước 4: Xử lý FIRST_TIME với RUN SPLITTING cho các placeholder còn lại
        if (!formDataCopy.isEmpty()) {
            fillFirstTimeWithRunSplitting(paragraph, formDataCopy);
        }

        log.debug("Completed HYBRID with RUN SPLITTING");
    }

    /**
     * FIRST TIME FILL với RUN SPLITTING - BẢO TOÀN FORMATTING
     */
    private void fillFirstTimeWithRunSplitting(XWPFParagraph paragraph, Map<String, Object> formData) {
        List<XWPFRun> runs = paragraph.getRuns();
        if (runs == null || runs.isEmpty()) return;

        debugParagraphRuns(paragraph, "BEFORE RUN SPLITTING FILL");

        // Tìm tất cả replacements cần thực hiện
        List<PlaceholderReplacement> allReplacements = findAllReplacementsInParagraph(paragraph, formData);

        if (allReplacements.isEmpty()) {
            log.debug("No replacements found in paragraph");
            return;
        }

        // Sắp xếp replacements theo vị trí (từ cuối lên đầu để tránh conflict index)
        allReplacements.sort((r1, r2) -> Integer.compare(r2.startIndex, r1.startIndex));

        // Thực hiện replacements với run splitting
        for (PlaceholderReplacement replacement : allReplacements) {
            performReplacementWithRunSplitting(paragraph, replacement);
        }

        debugParagraphRuns(paragraph, "AFTER RUN SPLITTING FILL");
    }

    /**
     * Tìm tất cả placeholder cần replace trong paragraph
     */
    private List<PlaceholderReplacement> findAllReplacementsInParagraph(XWPFParagraph paragraph, Map<String, Object> formData) {
        List<PlaceholderReplacement> replacements = new ArrayList<>();
        ParagraphTextInfo paragraphInfo = collectParagraphTextInfoExcludingMarkers(paragraph);
        String fullText = paragraphInfo.fullText;

        for (String placeholderKey : formData.keySet()) {
            if (!isBracketedPlaceholder(placeholderKey)) continue;

            if (fullText.contains(placeholderKey)) {
                String value = formData.get(placeholderKey) != null ? formData.get(placeholderKey).toString() : "";

                // Tìm tất cả occurrences của placeholder
                int startIndex = 0;
                while ((startIndex = fullText.indexOf(placeholderKey, startIndex)) != -1) {
                    int endIndex = startIndex + placeholderKey.length();

                    replacements.add(new PlaceholderReplacement(startIndex, endIndex, value, placeholderKey));
                    log.debug("Found placeholder '{}' at position {}-{}", placeholderKey, startIndex, endIndex);

                    startIndex = endIndex;
                }
            }
        }

        return replacements;
    }

    /**
     * Thực hiện replacement với RUN SPLITTING để bảo toàn formatting
     */
    private void performReplacementWithRunSplitting(XWPFParagraph paragraph, PlaceholderReplacement replacement) {
        ParagraphTextInfo paragraphInfo = collectParagraphTextInfoExcludingMarkers(paragraph);

        // Tìm run chứa placeholder
        RunInfo runContainingPlaceholder = findRunContainingPlaceholder(paragraphInfo, replacement);

        if (runContainingPlaceholder == null) {
            log.warn(
                "Could not find run containing placeholder '{}' at position {}-{}",
                replacement.placeholderKey,
                replacement.startIndex,
                replacement.endIndex
            );
            return;
        }

        log.debug(
            "Replacing '{}' with '{}' in run: '{}'",
            replacement.placeholderKey,
            replacement.newValue,
            runContainingPlaceholder.runText
        );

        // THỰC HIỆN RUN SPLITTING VÀ REPLACE
        splitRunAndReplace(paragraph, runContainingPlaceholder, replacement);
    }

    /**
     * Tìm run chứa placeholder và vị trí cụ thể trong run
     */
    private RunInfo findRunContainingPlaceholder(ParagraphTextInfo paragraphInfo, PlaceholderReplacement replacement) {
        for (RunTextInfo runInfo : paragraphInfo.runInfos) {
            if (replacement.startIndex >= runInfo.globalStart && replacement.endIndex <= runInfo.globalEnd) {
                int localStart = replacement.startIndex - runInfo.globalStart;
                int localEnd = replacement.endIndex - runInfo.globalStart;

                if (localStart >= 0 && localEnd <= runInfo.text.length()) {
                    return new RunInfo(runInfo.run, runInfo.text, runInfo.globalStart, runInfo.globalEnd, localStart, localEnd);
                }
            }
        }
        return null;
    }

    /**
     * TÁCH RUN VÀ THỰC HIỆN REPLACE - BẢO TOÀN FORMATTING
     */
    private void splitRunAndReplace(XWPFParagraph paragraph, RunInfo runInfo, PlaceholderReplacement replacement) {
        XWPFRun originalRun = runInfo.run;
        String originalText = runInfo.runText;

        log.debug("Splitting run: '{}' at position {}-{}", originalText, runInfo.localStart, runInfo.localEnd);

        // TÁCH THÀNH 3 PHẦN:
        String beforeText = originalText.substring(0, runInfo.localStart);
        String replacementText = replacement.newValue;
        String afterText = originalText.substring(runInfo.localEnd);

        // Tìm index của original run trong paragraph
        int originalRunIndex = findRunIndex(paragraph, originalRun);
        if (originalRunIndex == -1) {
            log.warn("Could not find original run index");
            return;
        }

        // XÓA RUN GỐC
        paragraph.removeRun(originalRunIndex);

        // TẠO CÁC RUN MỚI VỚI FORMATTING GỐC

        // 1. Run cho text trước placeholder
        if (!beforeText.isEmpty()) {
            XWPFRun beforeRun = paragraph.insertNewRun(originalRunIndex++);
            beforeRun.setText(beforeText);
            copyRunFormatting(originalRun, beforeRun);
            log.debug("Created beforeRun: '{}'", beforeText);
        }

        // 2. Run cho giá trị thay thế
        XWPFRun replacementRun = paragraph.insertNewRun(originalRunIndex++);
        replacementRun.setText(replacementText);
        copyRunFormatting(originalRun, replacementRun);
        log.debug("Created replacementRun: '{}'", replacementText);

        // 3. Run cho text sau placeholder
        if (!afterText.isEmpty()) {
            XWPFRun afterRun = paragraph.insertNewRun(originalRunIndex);
            afterRun.setText(afterText);
            copyRunFormatting(originalRun, afterRun);
            log.debug("Created afterRun: '{}'", afterText);
        }

        // 4. THÊM MARKER sau replacement run
        addMarkerRunAfterReplacement(paragraph, replacementRun, replacement.placeholderKey);

        log.debug("Successfully split and replaced '{}' with '{}'", replacement.placeholderKey, replacementText);
    }

    /**
     * Tìm index của run trong paragraph
     */
    private int findRunIndex(XWPFParagraph paragraph, XWPFRun targetRun) {
        List<XWPFRun> runs = paragraph.getRuns();
        for (int i = 0; i < runs.size(); i++) {
            if (runs.get(i) == targetRun) {
                return i;
            }
        }
        return -1;
    }

    /**
     * Thêm marker run ngay sau replacement run
     */
    private void addMarkerRunAfterReplacement(XWPFParagraph paragraph, XWPFRun replacementRun, String placeholderKey) {
        int replacementIndex = findRunIndex(paragraph, replacementRun);
        if (replacementIndex != -1) {
            XWPFRun markerRun = paragraph.insertNewRun(replacementIndex + 1);
            markerRun.setText(MARKER_PREFIX + placeholderKey);
            applyHiddenFormatting(markerRun);
            log.debug("Added marker: {}", MARKER_PREFIX + placeholderKey);
        }
    }

    /**
     * Fill lần đầu: SỬ DỤNG RUN SPLITTING
     */
    private void fillFirstTimePreserveFormatting(XWPFParagraph paragraph, Map<String, Object> formData) {
        log.debug("Using RUN SPLITTING approach for first time fill");
        fillFirstTimeWithRunSplitting(paragraph, formData);
    }

    /**
     * Gom toàn bộ thông tin text và runs - LOẠI BỎ MARKER RUNS
     */
    private ParagraphTextInfo collectParagraphTextInfoExcludingMarkers(XWPFParagraph paragraph) {
        ParagraphTextInfo info = new ParagraphTextInfo();
        StringBuilder fullText = new StringBuilder();

        List<XWPFRun> runs = paragraph.getRuns();
        for (XWPFRun run : runs) {
            String runText = run.getText(0);
            if (runText == null) runText = "";

            if (isMarkerRun(runText)) {
                log.debug("Skipping marker run: '{}'", runText);
                continue;
            }

            int start = fullText.length();
            fullText.append(runText);
            int end = fullText.length();

            info.runInfos.add(new RunTextInfo(run, runText, start, end));
        }

        info.fullText = fullText.toString();
        log.debug("Collected text (excluding markers): '{}'", info.fullText);
        return info;
    }

    /**
     * Xử lý UPDATE cho tất cả markers
     */
    private Set<String> processUpdateForAllMarkers(XWPFParagraph paragraph, Map<String, Object> formData) {
        Set<String> processedFields = new HashSet<>();
        List<XWPFRun> runs = paragraph.getRuns();

        for (int i = 0; i < runs.size(); i++) {
            XWPFRun run = runs.get(i);
            String runText = run.getText(0);

            if (runText != null && isMarkerRun(runText)) {
                String fieldName = extractFieldNameFromMarker(runText);

                if (fieldName != null && formData.containsKey(fieldName) && i > 0) {
                    XWPFRun valueRun = runs.get(i - 1);
                    String currentValue = valueRun.getText(0);
                    String newValue = formData.get(fieldName) != null ? formData.get(fieldName).toString() : "";

                    if (!newValue.equals(currentValue)) {
                        valueRun.setText(newValue, 0);
                        processedFields.add(fieldName);
                        log.debug("UPDATE processed field '{}': '{}' -> '{}'", fieldName, currentValue, newValue);
                    } else {
                        log.debug("UPDATE skipped field '{}' - same value", fieldName);
                        processedFields.add(fieldName);
                    }
                }
            }
        }

        return processedFields;
    }

    /**
     * Fill update: CHỈ thay thế phần giá trị, giữ nguyên các text khác
     */
    private void fillUpdatePreserveAllRuns(XWPFParagraph paragraph, Map<String, Object> formData) {
        List<XWPFRun> runs = paragraph.getRuns();
        if (runs == null || runs.isEmpty()) return;

        debugParagraphRuns(paragraph, "BEFORE UPDATE");

        Map<XWPFRun, FieldUpdateInfo> updates = new HashMap<>();
        Set<XWPFRun> processedValueRuns = new HashSet<>();

        for (int i = 0; i < runs.size(); i++) {
            XWPFRun currentRun = runs.get(i);
            String runText = currentRun.getText(0);

            if (runText != null && isMarkerRun(runText)) {
                String fieldName = extractFieldNameFromMarker(runText);
                log.debug("Found marker: {} for field: {}", runText, fieldName);

                if (fieldName != null && formData.containsKey(fieldName) && i > 0) {
                    XWPFRun valueRun = runs.get(i - 1);

                    if (!processedValueRuns.contains(valueRun)) {
                        String currentValue = valueRun.getText(0);
                        String newValue = formData.get(fieldName) != null ? formData.get(fieldName).toString() : "";

                        if (!newValue.equals(currentValue)) {
                            updates.put(valueRun, new FieldUpdateInfo(currentValue, newValue, valueRun));
                            processedValueRuns.add(valueRun);
                            log.debug("Will update field '{}' from '{}' to '{}'", fieldName, currentValue, newValue);
                        }
                    }
                }
            }
        }

        for (Map.Entry<XWPFRun, FieldUpdateInfo> update : updates.entrySet()) {
            updateRunSimply(update.getKey(), update.getValue());
        }

        debugParagraphRuns(paragraph, "AFTER UPDATE");
    }

    /**
     * Update run đơn giản - thay thế toàn bộ text
     */
    private void updateRunSimply(XWPFRun targetRun, FieldUpdateInfo updateInfo) {
        String currentText = targetRun.getText(0);
        if (currentText == null) return;

        String newValue = updateInfo.newValue;
        log.debug("Updating run: '{}' -> '{}'", currentText, newValue);
        targetRun.setText(newValue, 0);
    }

    /**
     * Kiểm tra xem key có phải là {{placeholder}} không
     */
    private boolean isBracketedPlaceholder(String key) {
        return key.startsWith("{{") && key.endsWith("}}");
    }

    /**
     * Extract field name từ marker text
     */
    private String extractFieldNameFromMarker(String markerText) {
        if (markerText != null && markerText.startsWith(MARKER_PREFIX)) {
            String fieldContent = markerText.substring(MARKER_PREFIX.length());
            if (isBracketedPlaceholder(fieldContent)) {
                return fieldContent;
            } else {
                String converted = "{{" + fieldContent + "}}";
                if (isValidPlaceholderName(fieldContent)) {
                    return converted;
                }
            }
        }
        return null;
    }

    /**
     * Kiểm tra tên placeholder hợp lệ
     */
    private boolean isValidPlaceholderName(String name) {
        if (name == null || name.trim().isEmpty()) return false;
        return !name.contains(MARKER_PREFIX);
    }

    /**
     * Áp dụng hidden formatting cho marker run
     */
    private void applyHiddenFormatting(XWPFRun run) {
        try {
            run.setFontSize(HIDDEN_FONT_SIZE);
            run.setColor(HIDDEN_FONT_COLOR);
            run.setBold(false);
            run.setItalic(false);
        } catch (Exception e) {
            log.debug("Could not apply hidden formatting: {}", e.getMessage());
        }
    }

    /**
     * Kiểm tra xem run có phải là marker run không
     */
    private boolean isMarkerRun(String runText) {
        return runText != null && runText.startsWith(MARKER_PREFIX);
    }

    /**
     * Copy formatting từ run nguồn sang run đích - ĐẦY ĐỦ
     */
    private void copyRunFormatting(XWPFRun source, XWPFRun target) {
        if (source == null || target == null) return;

        try {
            // Basic formatting
            target.setBold(source.isBold());
            target.setItalic(source.isItalic());
            target.setUnderline(source.getUnderline());
            target.setStrikeThrough(source.isStrikeThrough());

            // Font properties
            target.setFontSize(source.getFontSize());
            target.setFontFamily(source.getFontFamily());
            target.setColor(source.getColor());

            // Position & spacing
            target.setSubscript(source.getSubscript());
            target.setTextPosition(source.getTextPosition());
        } catch (Exception e) {
            log.debug("Error copying run formatting: {}", e.getMessage());
        }
    }

    /**
     * Lấy toàn bộ text của paragraph
     */
    private String getFullParagraphText(XWPFParagraph paragraph) {
        StringBuilder text = new StringBuilder();
        for (XWPFRun run : paragraph.getRuns()) {
            String runText = run.getText(0);
            if (runText != null) {
                text.append(runText);
            }
        }
        return text.toString();
    }

    /**
     * Debug method để kiểm tra cấu trúc runs
     */
    private void debugParagraphRuns(XWPFParagraph paragraph, String context) {
        if (log.isDebugEnabled()) {
            log.debug("=== DEBUG PARAGRAPH: {} ===", context);
            List<XWPFRun> runs = paragraph.getRuns();
            for (int i = 0; i < runs.size(); i++) {
                XWPFRun run = runs.get(i);
                String text = run.getText(0);
                String markerInfo = (text != null && isMarkerRun(text)) ? " [MARKER]" : "";
                log.debug("Run {}: '{}'{}", i, text, markerInfo);
            }
            log.debug("Full text: '{}'", getFullParagraphText(paragraph));
            log.debug("=== END DEBUG ===");
        }
    }

    private void processHeadersAndFooters(XWPFDocument document, Map<String, Object> formData, FillMode mode) {
        try {
            processHeaderFooterParts(document.getHeaderList(), formData, mode);
            processHeaderFooterParts(document.getFooterList(), formData, mode);
        } catch (Exception e) {
            log.warn("Error processing headers/footers: {}", e.getMessage());
        }
    }

    /**
     * Generic method để xử lý cả headers và footers
     */
    private void processHeaderFooterParts(List<? extends IBody> parts, Map<String, Object> formData, FillMode mode) {
        for (IBody part : parts) {
            for (XWPFParagraph paragraph : part.getParagraphs()) {
                processParagraphWithMode(paragraph, formData, mode);
            }

            for (XWPFTable table : part.getTables()) {
                for (XWPFTableRow row : table.getRows()) {
                    for (XWPFTableCell cell : row.getTableCells()) {
                        for (XWPFParagraph paragraph : cell.getParagraphs()) {
                            processParagraphWithMode(paragraph, formData, mode);
                        }
                    }
                }
            }
        }
    }
}
