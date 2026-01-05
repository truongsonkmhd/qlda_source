package com.qlda.sontay.service.excel;

import com.qlda.sontay.domain.disbursement.Disbursement;
import com.qlda.sontay.domain.embedded_model.Difficulty;
import com.qlda.sontay.domain.embedded_model.DisbursementItem;
import com.qlda.sontay.domain.project.Project;

import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.util.List;

public interface IExcelCustomService {

    ByteArrayInputStream fillAndExportExcelDashboard(List<Project> projects) throws Exception;

    ByteArrayInputStream exportExcelDifficulty(List<Difficulty> difficulties) throws Exception;

    ByteArrayInputStream exportExcelDisbursement(List<Disbursement> disbursements) throws Exception;

}
