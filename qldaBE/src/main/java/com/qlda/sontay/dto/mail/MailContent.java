package com.qlda.sontay.dto.mail;

import com.qlda.sontay.domain.embedded_model.Difficulty;
import com.qlda.sontay.domain.project.Project;
import com.qlda.sontay.domain.project.project_phase.ProjectPhase;
import com.qlda.sontay.dto.UserDTO;
import com.qlda.sontay.dto.auth.response.UserResponse;
import com.qlda.sontay.dto.project.ProjectDTO;
import com.qlda.sontay.dto.project.ProjectTaskDTO;
import com.qlda.sontay.exception.payload.DataNotFoundException;
import com.qlda.sontay.repository.auth.UserRepository;
import com.qlda.sontay.repository.project.ProjectPhaseRepository;
import com.qlda.sontay.repository.project.ProjectRepository;
import jakarta.servlet.http.HttpServletRequest;
import lombok.AccessLevel;
import lombok.RequiredArgsConstructor;
import lombok.experimental.FieldDefaults;
import lombok.extern.slf4j.Slf4j;
import org.apache.logging.log4j.util.Strings;
import org.bson.types.ObjectId;
import org.springframework.stereotype.Component;

import java.util.List;

@Component

@RequiredArgsConstructor
@FieldDefaults(level = AccessLevel.PRIVATE, makeFinal = true)
@Slf4j
public class MailContent {

    ProjectRepository projectRepository;
    ProjectPhaseRepository projectPhaseRepository;
    UserRepository userRepository;

    private final String PROJECT_TASK_CREATE_CONTENT = """
            <p>Xin chào,</p>
            <p>Một nhiệm vụ mới vừa được khởi tạo từ một trong số các Dự án mà bạn đã tham gia.</p>
            <p><b>Dự án:</b> %s</p>
            <p><b>Giai đoạn:</b> %s</p>
            <p><b>Trạng thái:</b> %s</p>
            <p><b>Công việc:</b> %s</p>
            <p><b>Người quản lý:</b> %s</p>
            <p><b>Thành viên tham gia dự án:</b></p>
            %s
            <p>Xem chi tiết tại đây:
              <a href="%s" target="_blank"
                    style="display:inline-block;background-color:#2563eb;color:white;
                    padding:8px 14px;border-radius:6px;text-decoration:none;">
                    Xem chi tiết nhiệm vụ
              </a>
            </p>
            <br/>
            <p>Trân trọng,<br/>Đội ngũ Quản lý Dự án Sơn Tây<br/>
            <small>Nếu bạn không phải người nhận dự kiến, vui lòng bỏ qua email này.</small></p>
        """;

    private final String PROJECT_TASK_UPDATE_CONTENT = """
            <p>Xin chào,</p>
            <p>Một nhiệm vụ của bạn đã được cập nhật từ một trong số các Dự án mà bạn đã tham gia.</p>
            <p><b>Dự án:</b> %s</p>
            <p><b>Giai đoạn:</b> %s</p>
            <p><b>Trạng thái:</b> %s</p>
            <p><b>Công việc:</b> %s</p>
            <p><b>Người quản lý:</b> %s</p>
            <p><b>Người chỉnh sửa:</b> %s</p>
            <p><b>Thành viên tham gia dự án:</b></p>
            %s
            <p>Xem chi tiết tại đây:
              <a href="%s" target="_blank"
                    style="display:inline-block;background-color:#2563eb;color:white;
                    padding:8px 14px;border-radius:6px;text-decoration:none;">
                    Xem chi tiết nhiệm vụ
              </a>
            </p>
            <br/>
            <p>Trân trọng,<br/>Đội ngũ Quản lý Dự án Sơn Tây<br/>
            <small>Nếu bạn không phải người nhận dự kiến, vui lòng bỏ qua email này.</small></p>
        """;

    private final String PROJECT_CREATE_CONTENT = """
            <p>Xin chào,</p>
            <p>Một dự án vừa được tạo trong hệ thống quản lý dự án Sơn Tây.</p>
            <p><b>Tên dự án:</b> %s</p>
            <p><b>Người quản lý:</b> %s</p>
            <p><b>Thành viên tham gia:</b></p>
            %s
            <p>Xem chi tiết tại đây:
              <a href="%s" target="_blank"
                    style="display:inline-block;background-color:#2563eb;color:white;
                    padding:8px 14px;border-radius:6px;text-decoration:none;">
                    Xem chi tiết dự án
              </a>
            </p>
            <br/>
            <p>Trân trọng,<br/>Đội ngũ Quản lý Dự án Sơn Tây<br/>
            <small>Nếu bạn không phải người nhận dự kiến, vui lòng bỏ qua email này.</small></p>
        """;

    private final String PROJECT_UPDATE_CONTENT = """
            <p>Xin chào,</p>
            <p>Một dự án vừa được cập nhật trong hệ thống quản lý dự án Sơn Tây.</p>
            <p><b>Tên dự án:</b> %s</p>
            <p><b>Người quản lý:</b> %s</p>
            <p><b>Người chỉnh sửa:</b> %s</p>
            <p><b>Thành viên tham gia:</b></p>
            %s
            <p>Xem chi tiết tại đây:
              <a href="%s" target="_blank"
                    style="display:inline-block;background-color:#2563eb;color:white;
                    padding:8px 14px;border-radius:6px;text-decoration:none;">
                    Xem chi tiết dự án
              </a>
            </p>
            <br/>
            <p>Trân trọng,<br/>Đội ngũ Quản lý Dự án Sơn Tây<br/>
            <small>Nếu bạn không phải người nhận dự kiến, vui lòng bỏ qua email này.</small></p>
        """;

    private final String DIFFICULTY_CREATE_CONTENT = """
            <p>Xin chào,</p>
            <p>Dự án của bạn đang có vướng mắc chưa được giải quyết.</p>
            <p><b>Tên dự án:</b> %s</p>
            <p><b>Người quản lý:</b> %s</p>
            <p><b>Danh sách vướng mắc chưa giải quyết:</b></p>
            %s
            <p>Xem chi tiết tại đây:
              <a href="%s" target="_blank"
                    style="display:inline-block;background-color:#2563eb;color:white;
                    padding:8px 14px;border-radius:6px;text-decoration:none;">
                    Xem chi tiết dự án
              </a>
            </p>
            <br/>
            <p>Trân trọng,<br/>Đội ngũ Quản lý Dự án Sơn Tây<br/>
            <small>Nếu bạn không phải người nhận dự kiến, vui lòng bỏ qua email này.</small></p>
        """;

    private final String DIFFICULTY_UPDATE_CONTENT = """
            <p>Xin chào,</p>
            <p>Dự án của bạn có vướng mắc đã được cập nhật.</p>
            <p><b>Tên dự án:</b> %s</p>
            <p><b>Người quản lý:</b> %s</p>
            <p><b>Người chỉnh sửa:</b> %s</p>
            <p><b>Vướng mắc được cập nhật:</b></p>
            %s
            <p>Xem chi tiết tại đây:
              <a href="%s" target="_blank"
                    style="display:inline-block;background-color:#2563eb;color:white;
                    padding:8px 14px;border-radius:6px;text-decoration:none;">
                    Xem chi tiết dự án
              </a>
            </p>
            <br/>
            <p>Trân trọng,<br/>Đội ngũ Quản lý Dự án Sơn Tây<br/>
            <small>Nếu bạn không phải người nhận dự kiến, vui lòng bỏ qua email này.</small></p>
        """;

    //tạo dự án
    public String createMailContent(ProjectDTO projectDTO, HttpServletRequest req) {
        String baseUrl = req.getHeader("Origin");
        String fullLink = baseUrl + "/projects/" + projectDTO.getId();
        StringBuilder membersHtml = new StringBuilder();

        if (projectDTO.getUserMembers() == null || projectDTO.getUserMembers().isEmpty()) {
            membersHtml.append("<p><i>Chưa có thành viên nào trong dự án.</i></p>");
        } else {
            membersHtml.append("<ul>");
            for (UserDTO m : projectDTO.getUserMembers()) {
                membersHtml.append("<li>")
                    .append(m.getFullName())
                    .append("</li>");
            }
            membersHtml.append("</ul>");
        }

        return PROJECT_CREATE_CONTENT
            .formatted(
                projectDTO.getName(),
                projectDTO.getUserManager() == null ? Strings.EMPTY : projectDTO.getUserManager().getFullName(),
                membersHtml,
                fullLink
            );
    }

    // tạo công việc
    public String createMailContent(ProjectTaskDTO projectTaskDTO, HttpServletRequest req) {
        ProjectPhase projectPhase = this.projectPhaseRepository.findByTasks_Id(new ObjectId(projectTaskDTO.getId())).orElseThrow();

        Project project = projectRepository.findFirstByPhases_Id(projectPhase.getId()).orElseThrow(() -> new DataNotFoundException("Dự án không có giai đoạn và công việc này"));

        String baseUrl = req.getHeader("Origin");
        String fullLink = baseUrl + "/tasks/" + projectTaskDTO.getId();

        StringBuilder membersHtml = new StringBuilder();

        if (projectTaskDTO.getAssignUsers() == null || projectTaskDTO.getAssignUsers().isEmpty()) {
            membersHtml.append("<p><i>Chưa có thành viên nào trong dự án.</i></p>");
        } else {
            membersHtml.append("<ul>");
            for (UserResponse m : projectTaskDTO.getAssignUsers()) {
                membersHtml.append("<li>")
                    .append(m.getFullName())
                    .append("</li>");
            }
            membersHtml.append("</ul>");
        }

        return PROJECT_TASK_CREATE_CONTENT.formatted(
            project.getName(),
            projectPhase.getName(),
            projectTaskDTO.getTaskStatus().name(),
            projectTaskDTO.getName(),
            project.getUserManager() != null ? project.getUserManager().getFullName() : Strings.EMPTY,
            membersHtml,
            fullLink
        );
    }

    public String createMailContent(ProjectDTO projectDTO, HttpServletRequest req, String userChange) {
        String baseUrl = req.getHeader("Origin");
        String fullLink = baseUrl + "/projects/" + projectDTO.getId();

        StringBuilder membersHtml = new StringBuilder();

        if (projectDTO.getUserMembers() == null || projectDTO.getUserMembers().isEmpty()) {
            membersHtml.append("<p><i>Không có thành viên nào trong dự án.</i></p>");
        } else {
            membersHtml.append("<ul>");
            for (UserDTO m : projectDTO.getUserMembers()) {
                membersHtml.append("<li>")
                    .append(m.getFullName())
                    .append("</li>");
            }
            membersHtml.append("</ul>");
        }

        String fullName = userRepository.findByUserName(userChange)
            .orElseThrow(() -> new DataNotFoundException("Người dùng không tồn tai"))
            .getFullName();

        return PROJECT_UPDATE_CONTENT
            .formatted(
                projectDTO.getName(),
                projectDTO.getUserManager() == null ? Strings.EMPTY : projectDTO.getUserManager().getFullName(),
                fullName,
                membersHtml,
                fullLink
            );
    }

    public String createMailContent(ProjectTaskDTO projectTaskDTO, HttpServletRequest req, String userChange) {
        ProjectPhase projectPhase = this.projectPhaseRepository.findByTasks_Id(new ObjectId(projectTaskDTO.getId())).orElseThrow();

        Project project = projectRepository.findFirstByPhases_Id(projectPhase.getId()).orElseThrow(() -> new DataNotFoundException("Dự án không có giai đoạn và công việc này"));

        String baseUrl = req.getHeader("Origin");
        String fullLink = baseUrl + "/tasks/" + projectTaskDTO.getId();

        StringBuilder membersHtml = new StringBuilder();

        if (projectTaskDTO.getAssignUsers() == null || projectTaskDTO.getAssignUsers().isEmpty()) {
            membersHtml.append("<p><i>Không có thành viên nào trong nhiệm vụ.</i></p>");
        } else {
            membersHtml.append("<ul>");
            for (UserResponse m : projectTaskDTO.getAssignUsers()) {
                membersHtml.append("<li>")
                    .append(m.getFullName())
                    .append("</li>");
            }
            membersHtml.append("</ul>");
        }

        String fullName = userRepository.findByUserName(userChange).orElseThrow(() -> new DataNotFoundException("Người dùng không tồn tai")).getFullName();

        return PROJECT_TASK_UPDATE_CONTENT.formatted(
            project.getName(),
            projectPhase.getName(),
            projectTaskDTO.getTaskStatus().name(),
            projectTaskDTO.getName(),
            project.getUserManager() != null ? project.getUserManager().getFullName() : Strings.EMPTY,
            fullName,
            membersHtml,
            fullLink
        );
    }

    //vướng mắc

    public String createMailContent(ProjectDTO projectDTO, List<Difficulty> difficulty, HttpServletRequest request) {
        String baseUrl = request.getHeader("Origin");
        String fullLink = baseUrl + "/projects/" + projectDTO.getId();

        StringBuilder membersHtml = new StringBuilder();

        if (difficulty == null || difficulty.isEmpty()) {
            // hoặc người khác đã giải quyết vướng mắc hoặc lỗi
            membersHtml.append("<p><i>Không có vướng mắc nào.</i></p>");
        } else {
            membersHtml.append("<ul>");
            for (Difficulty m : difficulty) {
                membersHtml.append("<li>")
                    .append(m.getName())
                    .append("</li>");
            }
            membersHtml.append("</ul>");
        }

        return DIFFICULTY_CREATE_CONTENT
            .formatted(
                projectDTO.getName(),
                projectDTO.getUserManager() == null ? Strings.EMPTY : projectDTO.getUserManager().getFullName(),
                membersHtml,
                fullLink
            );
    }

    public String createMailContent(ProjectDTO projectDTO, String difficulty, HttpServletRequest request, String userChange) {
        String baseUrl = request.getHeader("Origin");
        String fullLink = baseUrl + "/projects/" + projectDTO.getId();

        String fullName = userRepository.findByUserName(userChange)
            .orElseThrow(() -> new DataNotFoundException("Người dùng không tồn tai"))
            .getFullName();

        return DIFFICULTY_UPDATE_CONTENT
            .formatted(
                projectDTO.getName(),
                projectDTO.getUserManager() == null ? Strings.EMPTY : projectDTO.getUserManager().getFullName(),
                fullName,
                difficulty,
                fullLink
            );
    }
}
