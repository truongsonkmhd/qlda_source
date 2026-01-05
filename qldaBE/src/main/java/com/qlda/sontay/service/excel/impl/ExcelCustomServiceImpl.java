package com.qlda.sontay.service.excel.impl;

import com.qlda.sontay.domain.disbursement.Disbursement;
import com.qlda.sontay.domain.embedded_model.Difficulty;
import com.qlda.sontay.domain.embedded_model.DisbursementItem;
import com.qlda.sontay.domain.project.Project;
import com.qlda.sontay.repository.project.ProjectRepository;
import com.qlda.sontay.service.excel.IExcelCustomService;
import org.apache.poi.ss.usermodel.*;
import org.apache.poi.xssf.usermodel.XSSFCellStyle;
import org.apache.poi.xssf.usermodel.XSSFColor;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.text.NumberFormat;
import java.time.format.DateTimeFormatter;
import java.util.Date;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

@Service
public class ExcelCustomServiceImpl implements IExcelCustomService {

    private static final Logger log = LoggerFactory.getLogger(ExcelCustomServiceImpl.class);
    private static final DateTimeFormatter DATE_FORMATTER = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private final ProjectRepository projectRepository;

    public ExcelCustomServiceImpl(ProjectRepository projectRepository) {
        this.projectRepository = projectRepository;
    }

    @Override
    public ByteArrayInputStream fillAndExportExcelDashboard(List<Project> projects) throws Exception {
        InputStream inputStream = getClass().getResourceAsStream("/templates/dashboard_export.xlsx");
        if (inputStream == null) {
            log.error("File mẫu không tìm thấy trong resources");
            throw new IllegalArgumentException("File mẫu không tìm thấy trong resources");
        }
        Workbook workbook = new XSSFWorkbook(inputStream);

        // Fill dữ liệu sheet Data
        Sheet sheet = workbook.getSheet("Data");
        if (sheet == null) {
            log.error("Sheet 'Data' không tồn tại trong file mẫu");
            throw new IllegalArgumentException("Sheet 'Data' không tồn tại trong file mẫu");
        }

        int rowNum = 1;
        for (Project project : projects) {
            Row row = sheet.createRow(rowNum++);
            try {
                createCell(row, 0, project.getName()); // tên
                createCell(row, 1, project.getDescription()); // mô tả
                createCell(row, 2, project.getStatus() != null ? project.getStatus().getValue() : null); // trạng thái
                Double progress = project.getProgress();
                createCell(row, 3, progress != null ? progress : 0.0 + "%"); // tiến độ
                createCell(row, 4, project.getStartDate()); // ngày bắt đầu
                createCell(row, 5, project.getEndDate()); // ngày kết thúc
                createCell(row, 6, project.getManager()); // quản lý
                createCell(row, 7, project.getTeamSize()); // số thành viên
                createCell(row, 8, project.getBudget()); // ngân sách kế hoạch
                createCell(row, 9, project.getBudget()); // Ngân sách thực tế
                createCell(row, 10, project.getCategory()); // nhóm dự án
                createCell(row, 11, project.getInvestor()); // chủ đầu tư
                createCell(row, 12, project.getCapitalProject()); // ngồn vốn
                createCell(row, 13, project.getManagementType()); // loại hình quản lý
                createCell(row, 14, project.getConstructionLevel()); // cấp công trình
                createCell(row, 15, project.getConstructionType()); //  loại công trình
                createCell(row, 16, project.getConstructionLocation()); // địa điểm xây dựng
                createCell(row, 17, project.getCategory()); // Danh mục
                createCell(row, 18, project.getLocation()); // vị trí
                createCell(row, 19, project.getCreatedAt()); // ngày tạo
                createCell(row, 20, project.getUpdatedAt()); // ngay chỉnh sửa
            } catch (Exception e) {
                log.error("Lỗi khi điền dữ liệu cho project: {}", project.getName(), e);
                throw e;
            }
        }

        // Fill dữ liệu sheet thông tin vướng mắc
        Sheet issuesSheet = workbook.getSheet("Thông tin vướng mắc");
        if (issuesSheet == null) {
            issuesSheet = workbook.createSheet("Thông tin vướng mắc");
        }
        CellStyle projectNameStyle = createProjectNameStyle(workbook);
        int currentRow = 0;
        currentRow++;
        List<Project> projectsDifficultys = projects.stream()
            .filter(p -> p.getDifficulties() != null && !p.getDifficulties().isEmpty())
            .collect(Collectors.toList());

        if (projectsDifficultys != null && !projectsDifficultys.isEmpty()) {
            for (Project project : projectsDifficultys) {
                if (project.getDifficulties() != null && !project.getDifficulties().isEmpty()) {

                    Row projectNameRow = issuesSheet.createRow(currentRow++);
                    Cell projectNameCell = projectNameRow.createCell(0);
                    projectNameCell.setCellValue(project.getName());
                    projectNameCell.setCellStyle(projectNameStyle);
                    issuesSheet.addMergedRegion(new org.apache.poi.ss.util.CellRangeAddress(currentRow - 1, currentRow - 1, 0, 4));

                    Row subHeaderRow = issuesSheet.createRow(currentRow++);
                    CellStyle subHeaderStyle = createSubHeaderStyle(workbook);
                    createStyledCell(subHeaderRow, 0, "STT", subHeaderStyle);
                    createStyledCell(subHeaderRow, 1, "Chi tiết", subHeaderStyle);
                    createStyledCell(subHeaderRow, 2, "Trạng thái", subHeaderStyle);
                    createStyledCell(subHeaderRow, 3, "Nhiệm vụ", subHeaderStyle);
                    createStyledCell(subHeaderRow, 4, "Giai đoạn", subHeaderStyle);

                    List<Difficulty> difficulties = project.getDifficulties();
                    int stt = 1;
                    for (Difficulty difficulty : difficulties) {
                        Row issueRow = issuesSheet.createRow(currentRow++);

                        createCell(issueRow, 0, stt++);

                        String detail = difficulty.getDescription() != null ? difficulty.getDescription() : difficulty.getName();
                        createCell(issueRow, 1, detail);

                        String status = (difficulty.getIsProcessed() != null && difficulty.getIsProcessed())
                            ? "Đã xử lý" : "Chưa xử lý";
                        createCell(issueRow, 2, status);

                        createCell(issueRow, 3, difficulty.getDifficultTask() != null ? difficulty.getDifficultTask() : "");

                        createCell(issueRow, 4, difficulty.getDifficultPhase() != null ? difficulty.getDifficultPhase() : "");
                    }
                    currentRow++;
                }
            }
        }

        workbook.setActiveSheet(workbook.getSheetIndex("Data"));
        sheet.setActiveCell(new org.apache.poi.ss.util.CellAddress("A1"));

        FormulaEvaluator evaluator = workbook.getCreationHelper().createFormulaEvaluator();


        evaluator.evaluateAll();
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try {
            workbook.write(out);
            log.info("Đã ghi file Excel, kích thước: {} bytes", out.size());
            if (out.size() == 0) {
                throw new IllegalStateException("File Excel bị rỗng sau khi ghi");
            }
        } catch (IOException e) {
            log.error("Lỗi khi ghi file Excel", e);
            throw e;
        } finally {
            workbook.close();
            inputStream.close();
        }
        return new ByteArrayInputStream(out.toByteArray());
    }

    @Override
    public ByteArrayInputStream exportExcelDifficulty(List<Difficulty> difficulties) throws Exception {
        InputStream inputStream = getClass().getResourceAsStream("/templates/dashboard_difficulty.xlsx");
        if (inputStream == null) {
            log.error("File mẫu không tìm thấy trong resources");
            throw new IllegalArgumentException("File mẫu không tìm thấy trong resources");
        }
        Workbook workbook = new XSSFWorkbook(inputStream);
        Sheet sheet = workbook.getSheet("Data");
        if (sheet == null) {
            log.error("Sheet 'Data' không tồn tại trong file mẫu");
            throw new IllegalArgumentException("Sheet 'Data' không tồn tại trong file mẫu");
        }
        int rowNum = 1;
        for (Difficulty difficulty : difficulties) {
            Row row = sheet.createRow(rowNum++);
            try {
                createCell(row, 0, rowNum);
                createCell(row, 1, difficulty.getName());
                createCell(row, 2, difficulty.getDescription());
                createCell(row, 3, difficulty.getIsProcessed() ? "Đã xử lý" : "Chưa xử lý");
                createCell(row, 4, difficulty.getDifficultTask());
                createCell(row, 5, difficulty.getDifficultPhase());
                createCell(row, 6, difficulty.getOccurredAt());
            } catch (Exception e) {
                log.error("Lỗi khi điền dữ liệu cho project: {}", difficulty.getName(), e);
                throw e;
            }
        }
        FormulaEvaluator evaluator = workbook.getCreationHelper().createFormulaEvaluator();
        evaluator.evaluateAll();
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try {
            workbook.write(out);
            log.info("Đã ghi file Excel, kích thước: {} bytes", out.size());
            if (out.size() == 0) {
                throw new IllegalStateException("File Excel bị rỗng sau khi ghi");
            }
        } catch (IOException e) {
            log.error("Lỗi khi ghi file Excel", e);
            throw e;
        } finally {
            workbook.close();
            inputStream.close();
        }
        return new ByteArrayInputStream(out.toByteArray());
    }

    @Override
    public ByteArrayInputStream exportExcelDisbursement(List<Disbursement> disbursements) throws Exception {
        InputStream inputStream = getClass().getResourceAsStream("/templates/disbursement_Report_Template.xlsx");
        if (inputStream == null) {
            log.error("File mẫu không tìm thấy trong resources");
            throw new IllegalArgumentException("File mẫu không tìm thấy trong resources");
        }
        Workbook workbook = new XSSFWorkbook(inputStream);
        Sheet sheet = workbook.getSheet("deNghi");
        int rowNum = 1;
        for (Disbursement disbursement : disbursements) {
            Row row = sheet.createRow(rowNum++);
            try {
                createCell(row, 0, rowNum);
                createCell(row, 1, disbursement.getCode());
                createCell(row, 2, disbursement.getProjectId());
                Project project = projectRepository.findById(disbursement.getProjectId())
                    .orElseThrow(() -> new RuntimeException("Không tìm thấy project id: " + disbursement.getProjectId()));
                createCell(row, 3, project.getName());
                createCell(row, 4, disbursement.getPeriod());
                List<String> milestones = disbursement.getMilestones();
                String milestonesText = (milestones != null && !milestones.isEmpty())
                    ? String.join(", ", milestones)
                    : "";
                createCell(row, 5, milestonesText);
                createCell(row, 6, disbursement.getCompletionPct());
                createCell(row, 7, disbursement.getAdvanceDeduction());
                createCell(row, 8, disbursement.getStatus().getValue());
                createCell(row, 9, disbursement.getUpdatedAt());
                createCell(row, 10, disbursement.getCreatedAt());
                createCell(row, 11, disbursement.getNote());
                double totalAmount = disbursement.getItems() != null
                    ? disbursement.getItems().stream()
                    .mapToDouble(item -> item.getAmount() != null ? item.getAmount() : 0.0)
                    .sum()
                    : 0.0;
                NumberFormat formatter = NumberFormat.getInstance(new Locale("vi", "VN"));
                String formattedAmount = formatter.format(totalAmount);
                createCell(row, 12, formattedAmount);
                createCell(row, 13, formattedAmount);
            } catch (Exception e) {
                log.error("Lỗi khi điền dữ liệu cho project: {}", disbursement.getCode(), e);
                throw e;
            }
        }
        FormulaEvaluator evaluator = workbook.getCreationHelper().createFormulaEvaluator();
        evaluator.evaluateAll();
        ByteArrayOutputStream out = new ByteArrayOutputStream();
        try {
            workbook.write(out);
            log.info("Đã ghi file Excel, kích thước: {} bytes", out.size());
            if (out.size() == 0) {
                throw new IllegalStateException("File Excel bị rỗng sau khi ghi");
            }
        } catch (IOException e) {
            log.error("Lỗi khi ghi file Excel", e);
            throw e;
        } finally {
            workbook.close();
            inputStream.close();
        }
        return new ByteArrayInputStream(out.toByteArray());
    }


    private CellStyle createProjectNameStyle(Workbook workbook) {
        XSSFCellStyle style = (XSSFCellStyle) workbook.createCellStyle();
        XSSFColor blueAccent1 = new XSSFColor(new java.awt.Color(0, 112, 192), null);
        Font font = workbook.createFont();
        font.setBold(true);
        font.setFontHeightInPoints((short) 12);
        font.setColor(IndexedColors.WHITE.getIndex());
        style.setFont(font);
        style.setAlignment(HorizontalAlignment.LEFT);
        style.setFillForegroundColor(blueAccent1);
        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);
        return style;
    }

    private CellStyle createSubHeaderStyle(Workbook workbook) {
        XSSFCellStyle style = (XSSFCellStyle) workbook.createCellStyle();

        XSSFColor blueAccent1Light40 = new XSSFColor(new java.awt.Color(157, 195, 230), null);
        style.setFillForegroundColor(blueAccent1Light40);
        style.setFillPattern(FillPatternType.SOLID_FOREGROUND);

        Font font = workbook.createFont();
        font.setBold(true);
        font.setColor(IndexedColors.BLACK.getIndex());
        style.setFont(font);

        style.setBorderTop(BorderStyle.THIN);
        style.setBorderBottom(BorderStyle.THIN);
        style.setBorderLeft(BorderStyle.THIN);
        style.setBorderRight(BorderStyle.THIN);

        style.setAlignment(HorizontalAlignment.LEFT);
        return style;
    }

    private void createStyledCell(Row row, int column, Object value, CellStyle style) {
        Cell cell = row.createCell(column);
        if (value == null) {
            cell.setBlank();
        } else if (value instanceof String) {
            cell.setCellValue((String) value);
        } else if (value instanceof Double) {
            cell.setCellValue((Double) value);
        } else if (value instanceof Integer) {
            cell.setCellValue((Integer) value);
        } else if (value instanceof Date) {
            CellStyle dateStyle = row.getSheet().getWorkbook().createCellStyle();
            dateStyle.cloneStyleFrom(style);
            CreationHelper createHelper = row.getSheet().getWorkbook().getCreationHelper();
            dateStyle.setDataFormat(createHelper.createDataFormat().getFormat("dd/MM/yyyy"));
            cell.setCellStyle(dateStyle);
            cell.setCellValue((Date) value);
            return;
        } else {
            cell.setCellValue(value.toString());
        }
        cell.setCellStyle(style);
    }

    private void createCell(Row row, int column, Object value) {
        Cell cell = row.createCell(column);
        if (value == null) {
            cell.setBlank();
        } else if (value instanceof String) {
            cell.setCellValue((String) value);
        } else if (value instanceof Double) {
            cell.setCellValue((Double) value);
        } else if (value instanceof Integer) {
            cell.setCellValue((Integer) value);
        } else if (value instanceof Date) {
            CellStyle dateStyle = row.getSheet().getWorkbook().createCellStyle();
            CreationHelper createHelper = row.getSheet().getWorkbook().getCreationHelper();
            dateStyle.setDataFormat(createHelper.createDataFormat().getFormat("dd/MM/yyyy"));
            cell.setCellStyle(dateStyle);
            cell.setCellValue((Date) value);
        } else {
            cell.setCellValue(value.toString());
        }
    }

}
