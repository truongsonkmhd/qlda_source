package com.qlda.sontay.domain.project;

import com.qlda.sontay.common.ProjectStatus;
import com.qlda.sontay.domain.user.User;
import com.qlda.sontay.domain.base.TimeFrameEntity;
import com.qlda.sontay.domain.embedded_model.BaseDocument;
import com.qlda.sontay.domain.embedded_model.Difficulty;
import com.qlda.sontay.domain.embedded_model.DocumentFolder;
import com.qlda.sontay.domain.project.project_phase.ProjectPhase;
import lombok.*;
import lombok.experimental.FieldDefaults;
import lombok.experimental.SuperBuilder;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.mongodb.core.mapping.DBRef;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.DocumentReference;
import org.springframework.data.mongodb.core.mapping.Field;

import java.text.DecimalFormat;
import java.text.DecimalFormatSymbols;
import java.text.SimpleDateFormat;
import java.util.*;
import java.util.stream.Collectors;

@Getter
@Setter
@SuperBuilder
@NoArgsConstructor
@AllArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE)
@Document(collection = "cl_project")
@Slf4j
public class Project extends TimeFrameEntity {

    @Field("name")
    String name;

    @Field("description")
    String description;

    @Field("taskStatus")
    ProjectStatus status;

    @Field("progress")
    Double progress;

    @Field("team_size")
    Integer teamSize;

    @Field("budget")
    Double budget;

    @Field("manager")
    String manager;

    @Field("category")
    String category;

    @Field("location")
    String location;

    // pháp lý đầu tư
    @Field("investment_level")
    String investmentLevel;

    @Field("investment_approval")
    String investmentApproval;

    @Field("project_group")
    String projectGroup;

    @Field("investor")
    String investor;

    @Field("investment_type")
    String investmentType;

    @Field("management_type")
    String managementType;

    @Field("project_scale")
    String projectScale;

    @Field("design_step_count")
    Integer designStepCount;

    @Field("design_capacity")
    String designCapacity;

    @Field("approval_date")
    Date approvalDate;

    @Field("legal_documents")
    List<String> legalDocuments;

    // xây dựng
    @Field("construction_level")
    String constructionLevel;

    @Field("construction_type")
    String constructionType;

    @Field("construction_location")
    String constructionLocation;

    @Field("design_standards")
    String designStandards;

    // hồ sơ & mục tiêu
    @Field("goals")
    String goals;

    @Field("synthetic_method")
    String syntheticMethod;

    @Field("notes")
    String notes;

    // liên kết
    @DocumentReference()
    List<ProjectPhase> phases;

    // gói thầu
    @Field("number_tbmt")
    String numberTBMT;

    @Field("time_execution")
    String timeExecution;

    @Field("contractor_company_name")
    List<String> contractorCompanyName;

    @Field("contractor")
    String contractor;

    @Field("contractor_type")
    String contractorType;

    @Field("contractor_price")
    Double contractorPrice;

    @Field("related_documents")
    List<BaseDocument> relatedDocuments;

    @Field("role_executor")
    String roleExecutor;

    // nguồn vốn
    @Field("capital_project")
    String capitalProject;

    // lĩnh vực
    @Field("field")
    String field;

    // tài liệu dự án
    @Field("document_folder")
    List<DocumentFolder> documentFolder;

    // các vướng măc
    @Field("difficulties")
    List<Difficulty> difficulties;

    // milestones
    @Field("milestones")
    List<String> milestones;

    @DBRef
    @Field("user_manager")
    User userManager;

    @DBRef
    @Field("user_members")
    List<User> userMembers;

    // utils \\
    public Map<String, Object> getMappingData(){
        Map<String, Object> result = new HashMap<>();
        SimpleDateFormat simpleDateFormat = new SimpleDateFormat("dd/MM/yyyy");

        log.info("========== GENERATING MAPPING DATA ==========");
        log.info("Project ID: {}", this.getId());
        log.info("Project Name: {}", this.getName());
        log.info("Project Description: {}", this.getDescription());

        // --- Thông tin cơ bản ---
        result.put("{{TenDuAn}}", this.getName() != null ? this.getName() : "");
        result.put("{{MoTaDuAn}}", this.getDescription() != null ? this.getDescription() : "");
        result.put("{{DiaDiem}}", this.getLocation() != null ? this.getLocation() : "");
        result.put("{{TrangThai}}", this.getStatus() != null ? this.getStatus().toString() : "");
        result.put("{{NgayBatDau}}", this.getStartDate() == null ? "" : simpleDateFormat.format(this.getStartDate()));
        result.put("{{NgayKetThuc}}", this.getEndDate() == null ? "" : simpleDateFormat.format(this.getEndDate()));
        result.put("{{TienDo}}", this.getProgress() != null ? String.valueOf(this.getProgress()) : "");
        result.put("{{SoLuongThanhVien}}", this.getTeamSize() != null ? String.valueOf(this.getTeamSize()) : "");
        result.put("{{NganSach}}", formatCurrency(this.getBudget()));
        result.put("{{NguoiQuanLy}}", this.getManager() != null ? this.getManager() : "");
        result.put("{{DanhMuc}}", this.getCategory() != null ? this.getCategory() : "");
        result.put("{{NguoiQuanLyHeThong}}", this.getUserManager() != null && this.getUserManager().getUsername() != null ? this.getUserManager().getUsername() : "");


        // --- Pháp lý đầu tư ---
        result.put("{{CapQDChuTruongDauTu}}", this.getInvestmentLevel() != null ? this.getInvestmentLevel() : "");
        result.put("{{PheDuyetQDDauTu}}", this.getInvestmentApproval() != null ? this.getInvestmentApproval() : "");
        result.put("{{NhomDuAn}}", this.getProjectGroup() != null ? this.getProjectGroup() : "");
        result.put("{{ChuDauTu}}", this.getInvestor() != null ? this.getInvestor() : "");
        result.put("{{LoaiHinhDauTu}}", this.getInvestmentType() != null ? this.getInvestmentType() : "");
        result.put("{{HinhThucQuanLy}}", this.getManagementType() != null ? this.getManagementType() : "");
        result.put("{{QuyMoDuAn}}", this.getProjectScale() != null ? this.getProjectScale() : "");
        result.put("{{SoBuocThietKe}}", this.getDesignStepCount() != null ? String.valueOf(this.getDesignStepCount()) : "");
        result.put("{{DonViThietKe}}", this.getDesignCapacity() != null ? this.getDesignCapacity() : "");
        result.put("{{NgayLapQuyetToan}}", this.getApprovalDate() == null ? "" : simpleDateFormat.format(this.getApprovalDate()));
        result.put("{{TaiLieuPhapLy}}", this.getLegalDocuments() != null ? String.join(", ", this.getLegalDocuments()) : "");

        // --- Xây dựng ---
        result.put("{{CapCongTrinh}}", this.getConstructionLevel() != null ? this.getConstructionLevel() : "");
        result.put("{{LoaiCongTrinh}}", this.getConstructionType() != null ? this.getConstructionType() : "");
        result.put("{{ViTriXayDung}}", this.getConstructionLocation() != null ? this.getConstructionLocation() : "");
        result.put("{{TieuChuanThietKe}}", this.getDesignStandards() != null ? this.getDesignStandards() : "");

        // --- Hồ sơ & Mục tiêu ---
        result.put("{{MucTieu}}", this.getGoals() != null ? this.getGoals() : "");
        result.put("{{PhuongPhapTongHop}}", this.getSyntheticMethod() != null ? this.getSyntheticMethod() : "");
        result.put("{{GhiChu}}", this.getNotes() != null ? this.getNotes() : "");

        // --- Gói thầu ---
        result.put("{{SoTBMT}}", this.getNumberTBMT() != null ? this.getNumberTBMT() : "");
        result.put("{{ThoiGianThucHienGoiThau}}", this.getTimeExecution() != null ? this.getTimeExecution() : "");
        result.put("{{TenCongTyNhaThau}}", this.getContractorCompanyName() != null ? String.join(", ", this.getContractorCompanyName()) : "");
        result.put("{{NhaThau}}", this.getContractor() != null ? this.getContractor() : "");
        result.put("{{GiaNhaThau}}", this.getContractorPrice() != null ? String.valueOf(this.getContractorPrice()) : "");
        result.put("{{VaiTroThucHien}}", this.getRoleExecutor() != null ? this.getRoleExecutor() : "");

        // --- Nguồn vốn & Lĩnh vực ---
        result.put("{{NguonVonDuAn}}", this.getCapitalProject() != null ? this.getCapitalProject() : "");
        result.put("{{LinhVuc}}", this.getField() != null ? this.getField() : "");

        // --- Các mục phức tạp (List Objects) - chuyển đổi sang chuỗi để hiển thị ---
        result.put("{{CacGiaiDoan}}", this.getPhases() != null ? this.getPhases().stream().map(ProjectPhase::toString).collect(Collectors.joining("; ")) : "");
        result.put("{{TaiLieuLienQuan}}", this.getRelatedDocuments() != null ? this.getRelatedDocuments().stream().map(BaseDocument::toString).collect(Collectors.joining("; ")) : "");
        result.put("{{ThuMucTaiLieu}}", this.getDocumentFolder() != null ? this.getDocumentFolder().stream().map(DocumentFolder::toString).collect(Collectors.joining("; ")) : "");
        result.put("{{CacVuongMac}}", this.getDifficulties() != null ? this.getDifficulties().stream().map(Difficulty::toString).collect(Collectors.joining("; ")) : "");
        result.put("{{CacCotMoc}}", this.getMilestones() != null ? String.join(", ", this.getMilestones()) : "");

        long filledFields = result.values().stream()
            .filter(v -> v != null && !v.toString().isEmpty())
            .count();
        log.info("Tổng số trường: {}, Trường đã điền: {}, Trường trống: {}",
            result.size(), filledFields, result.size() - filledFields);

        // Log chi tiết từng field (chỉ trong dev)
        if (log.isDebugEnabled()) {
            result.forEach((key, value) -> {
                String displayValue = value.toString();
                if (displayValue.length() > 50) {
                    displayValue = displayValue.substring(0, 50) + "...";
                }
                log.debug("  {} = '{}'", key, displayValue);
            });
        }

        log.info("=============================================");

        return result;
    }

    private String formatCurrency(Double amount) {
        if (amount == null) {
            return "";
        }

        try {
            // Tạo DecimalFormat với locale Việt Nam
            DecimalFormatSymbols symbols = new DecimalFormatSymbols(new Locale("vi", "VN"));
            symbols.setGroupingSeparator('.');
            symbols.setDecimalSeparator(',');

            DecimalFormat formatter = new DecimalFormat("#,##0", symbols);

            return formatter.format(amount) + " VNĐ";
        } catch (Exception e) {
            log.warn("Error formatting currency: {}", e.getMessage());
            return String.valueOf(amount);
        }
    }

}
