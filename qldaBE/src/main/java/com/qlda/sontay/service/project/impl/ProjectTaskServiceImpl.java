package com.qlda.sontay.service.project.impl;

import com.qlda.sontay.common.ActiveTab;
import com.qlda.sontay.common.Priority;
import com.qlda.sontay.common.TaskStatus;
import com.qlda.sontay.domain.auth.Role;
import com.qlda.sontay.domain.embedded_model.DiscussTask;
import com.qlda.sontay.domain.embedded_model.UserTaskActivity;
import com.qlda.sontay.domain.project.DocumentChecklistItem;
import com.qlda.sontay.domain.project.Project;
import com.qlda.sontay.domain.project.project_phase.ProjectPhase;
import com.qlda.sontay.domain.project.project_task.ProjectTask;
import com.qlda.sontay.domain.user.User;
import com.qlda.sontay.dto.project.ProjectDTO;
import com.qlda.sontay.dto.project.ProjectPhaseDTO;
import com.qlda.sontay.dto.project.ProjectTaskDTO;
import com.qlda.sontay.dto.project.TaskCountDTO;
import com.qlda.sontay.exception.payload.DataNotFoundException;
import com.qlda.sontay.mapper.project.ProjectDTOMapper;
import com.qlda.sontay.mapper.project.ProjectPhaseDTOMapper;
import com.qlda.sontay.mapper.project.ProjectTaskDTOMapper;
import com.qlda.sontay.repository.auth.UserRepository;
import com.qlda.sontay.repository.project.ProjectPhaseRepository;
import com.qlda.sontay.repository.project.ProjectRepository;
import com.qlda.sontay.repository.project.ProjectTaskRepository;
import com.qlda.sontay.security.AuthoritiesConstants;
import com.qlda.sontay.security.SecurityUtils;
import com.qlda.sontay.service.project.ProjectTaskService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.bson.Document;
import org.bson.types.ObjectId;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.Pageable;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.aggregation.*;
import org.springframework.data.mongodb.core.query.Criteria;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.util.*;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

import static org.springframework.data.mongodb.core.aggregation.Aggregation.*;

@Service
@RequiredArgsConstructor
@Slf4j
public class ProjectTaskServiceImpl implements ProjectTaskService {

    private static final String ALL_TASK = "ALL_TASK";
    private static final String MY_TASK_ASSIGNED = "MY_TASK_ASSIGNED";
    private static final String OVER_DUE = "OVER_DUE";

    private final ProjectTaskRepository projectTaskRepository;

    private final ProjectTaskDTOMapper projectTaskDTOMapper;

    private final ProjectPhaseDTOMapper projectPhaseDTOMapper;

    private final MongoTemplate mongoTemplate;

    private final ProjectPhaseRepository projectPhaseRepository;

    private final ProjectRepository projectRepository;

    private final ProjectDTOMapper projectDTOMapper;

    private final UserRepository userRepository;

    @Override
    public Page<ProjectTaskDTO> searchAdvanced(
        TaskStatus taskStatus,
        Priority priority,
        Date dateFrom,
        Date dateTo,
        Double progressMin,
        Double progressMax,
        String tab,
        String projectId,
        Pageable pageable
    ) {
        Query query = new Query();
        List<Criteria> criteriaList = typeSearch(tab);

        // 2. Task status
        if (taskStatus != null) {
            criteriaList.add(Criteria.where("taskStatus").is(taskStatus));
        }

        // 3. Priority
        if (priority != null) {
            criteriaList.add(Criteria.where("priority").is(priority));
        }

        // 4. Progress range
        if (progressMin != null || progressMax != null) {
            Criteria progressCriteria = Criteria.where("progress");
            if (progressMin != null) {
                progressCriteria = progressCriteria.gte(progressMin);
            }
            if (progressMax != null) {
                progressCriteria = progressCriteria.lte(progressMax);
            }
            criteriaList.add(progressCriteria);
        }

        // 5. Date range (startDate / endDate nằm trong khoảng)
        if (dateFrom != null && dateTo != null) {
            criteriaList.add(new Criteria().orOperator(
                Criteria.where("startDate").gte(dateFrom).lte(dateTo),
                Criteria.where("endDate").gte(dateFrom).lte(dateTo)
            ));
        } else if (dateFrom != null) {
            criteriaList.add(Criteria.where("endDate").gte(dateFrom));
        } else if (dateTo != null) {
            criteriaList.add(Criteria.where("startDate").lte(dateTo));
        }

        // Nếu user là ROLE_USER → chỉ đếm task thuộc project mà user là member
        User currentUser = userRepository.findByUserName(SecurityUtils.getCurrentUserLogin().orElseThrow())
            .orElseThrow();

        boolean isNormalUser = currentUser.getRole().getCode().equals(AuthoritiesConstants.USER);
        List<ObjectId> allowedTaskIds;
        if (isNormalUser && !Objects.equals(tab, ActiveTab.MY_TASK.getName())) {
            Query projectQuery = new Query(new Criteria().orOperator(
                Criteria.where("user_manager.$id").is(currentUser.getId()),
                Criteria.where("user_members.$id").is(currentUser.getId())
            ));
            projectQuery.fields().include("phases.tasks.id");

            List<Project> userProjects = mongoTemplate.find(projectQuery, Project.class);

            // Lấy danh sách ID của tất cả task trong các project đó
            allowedTaskIds = userProjects.stream()
                .map(Project::getPhases)
                .filter(Objects::nonNull)
                .flatMap(Collection::stream)
                .map(ProjectPhase::getTasks)
                .filter(Objects::nonNull)
                .flatMap(Collection::stream)
                .map(ProjectTask::getId)
                .distinct()
                .collect(Collectors.toList());

            if (allowedTaskIds.isEmpty()) {
                return Page.empty(pageable);
            }

            // Lọc các task nằm trong danh sách này
            criteriaList.add(Criteria.where("_id").in(allowedTaskIds));
        }

        if (Objects.equals(tab, ActiveTab.OVERDUE.getName())) {
            //endDate isBefore Date.now
            criteriaList.add(Criteria.where("endDate").lt(new Date()));
        }

        if (projectId != null) {
            // Tạo aggregation pipeline để lấy tất cả taskId trong project
            Aggregation aggregation = Aggregation.newAggregation(
                // Lọc theo projectId
                Aggregation.match(Criteria.where("_id").is(new ObjectId(projectId))),

                // Tách mảng phases ra từng phần tử
                Aggregation.unwind("phases"),

                // Tách mảng tasks trong mỗi phase
                Aggregation.unwind("phases.tasks"),

                // Lấy ra các taskId duy nhất
                Aggregation.group().addToSet("phases.tasks.id").as("taskIds")
            );

            AggregationResults<Document> result = mongoTemplate.aggregate(aggregation, "project", Document.class);
            List<ObjectId> projectTaskIds = new ArrayList<>();

            if (!result.getMappedResults().isEmpty()) {
                List<Object> taskIdObjects = (List<Object>) result.getMappedResults().get(0).get("taskIds");
                projectTaskIds = taskIdObjects.stream()
                    .filter(Objects::nonNull)
                    .map(id -> new ObjectId(id.toString()))
                    .collect(Collectors.toList());
            }

            if (projectTaskIds.isEmpty()) {
                return Page.empty(pageable);
            }

            // Thêm điều kiện lọc task thuộc project này
            criteriaList.add(Criteria.where("_id").in(projectTaskIds));
        }

        // Gộp criteria
        if (!criteriaList.isEmpty()) {
            query.addCriteria(new Criteria().andOperator(criteriaList.toArray(new Criteria[0])));
        }

        // Phân trang
        query.with(pageable);

        List<ProjectTask> resultTasks = mongoTemplate.find(query, ProjectTask.class);
        List<ProjectTaskDTO> tasksDTOs = projectTaskDTOMapper.toSearchDto(resultTasks);

        List<ObjectId> taskIds = resultTasks.stream()
            .map(task -> task.getId())
            .collect(Collectors.toList());

        List<Project> relatedProjects = this.findProjectsByTaskIds(taskIds);

        Map<String, Project> projectByTaskId = new HashMap<>();
        Map<String, ProjectPhase> phaseByTaskId = new HashMap<>();

        for (Project project : relatedProjects) {
            if (project.getPhases() != null) {
                for (ProjectPhase phase : project.getPhases()) {
                    if (phase.getTasks() != null) {
                        for (ProjectTask taskInPhase : phase.getTasks()) {
                            if (taskIds.contains(taskInPhase.getId())) {
                                projectByTaskId.put(taskInPhase.getId().toHexString(), project);
                                phaseByTaskId.put(taskInPhase.getId().toHexString(), phase);
                            }
                        }
                    }
                }
            }
        }

        tasksDTOs.forEach(task -> {
            Project project = projectByTaskId.get(task.getId());
            ProjectPhase phase = phaseByTaskId.get(task.getId());

            if (project != null && phase != null) {
                task.setProjectDTO(projectDTOMapper.toDtoResponseTask(project));
                task.setProjectPhaseDTO(projectPhaseDTOMapper.toDtoResponseTask(phase));
            }
        });

        // Count total
        long total = mongoTemplate.count(Query.of(query).limit(-1).skip(-1), ProjectTask.class);

        return new PageImpl<>(tasksDTOs, pageable, total);
    }

    private void addProjectMembershipCriteria(List<Criteria> criteriaList, String projectMemberId) {

        // Bước 1: Tìm tất cả các dự án mà người dùng là quản lý (userManager) hoặc thành viên (userMembers).
        Query projectQuery = new Query(new Criteria().orOperator(
            Criteria.where("user_manager.$id").is(new ObjectId(projectMemberId)),
            Criteria.where("user_members.$id").is(new ObjectId(projectMemberId))
        ));
        projectQuery.fields().include("phases"); // Chỉ lấy trường "phases" để tối ưu hóa.

        List<Project> projects = mongoTemplate.find(projectQuery, Project.class);

        // Bước 2: Từ các project, lấy ra tất cả các ID của các task.
        List<ObjectId> taskIds = projects.stream()
            .map(Project::getPhases)      // Lấy List<ProjectPhase> từ mỗi Project
            .filter(Objects::nonNull)     // Bỏ qua nếu project không có phase
            .flatMap(Collection::stream)  // Gộp tất cả các List<ProjectPhase> thành một Stream<ProjectPhase>
            .map(ProjectPhase::getTasks)  // Lấy List<ProjectTask> từ mỗi ProjectPhase
            .filter(Objects::nonNull)     // Bỏ qua nếu phase không có task
            .flatMap(Collection::stream)  // Gộp tất cả các List<ProjectTask> thành một Stream<ProjectTask>
            .map(ProjectTask::getId)      // Lấy ID (ObjectId) của mỗi ProjectTask
            .distinct()                   // Loại bỏ các ID trùng lặp
            .collect(Collectors.toList());

        // Nếu người dùng không thuộc dự án nào hoặc không có công việc nào
        if (taskIds.isEmpty()) {
            // Thêm một criteria không thể thỏa mãn để query không trả về kết quả nào.
            criteriaList.add(Criteria.where("_id").is(new ObjectId("000000000000000000000000")));
            return;
        }

        // Bước 3: Thêm criteria cuối cùng để lọc các ProjectTask theo danh sách ID đã thu thập.
        criteriaList.add(Criteria.where("_id").in(taskIds));
    }

    @Override
    @Transactional
    public ProjectTaskDTO create(ProjectTaskDTO req) {

        if (req.getStartDate() == null){
            req.setStartDate(new Date());
        }
        if (req.getEndDate() == null) {
            Calendar cal = Calendar.getInstance();
            cal.setTime(new Date());
            cal.add(Calendar.DAY_OF_MONTH, 7);
            req.setEndDate(cal.getTime());
        }

        ProjectTask projectTask = projectTaskDTOMapper.toEntity(req);
        projectTaskRepository.save(projectTask);

        ProjectTaskDTO projectTaskDTO = projectTaskDTOMapper.toDto(projectTask);
        if (StringUtils.hasText(req.getPhaseId())) {
            ProjectPhase projectPhase = projectPhaseRepository.findById(new ObjectId(req.getPhaseId())).orElseThrow();
            projectPhase.getTasks().add(projectTask);
            projectPhaseRepository.save(projectPhase);
            projectTaskDTO.setProjectPhaseDTO(projectPhaseDTOMapper.toDto(projectPhase));

            Project project = projectRepository.findFirstByPhases_Id(projectPhase.getId()).orElseThrow(() -> new DataNotFoundException("Dự án không có giai đoạn và công việc này"));
            projectTaskDTO.setProjectDTO(projectDTOMapper.toDto(project));
        }

        return projectTaskDTO;
    }

    @Override
    public ProjectTaskDTO findById(ObjectId projectTaskId) {
        // 1 Tìm task
        ProjectTask projectTask = projectTaskRepository.findById(projectTaskId)
            .orElseThrow(() -> new DataNotFoundException("ProjectTask not found with id: " + projectTaskId));

        // 2 Tìm phase chứa task này
        ProjectPhase projectPhase = projectPhaseRepository.findByTasks_Id(projectTask.getId())
            .orElseThrow(() -> new DataNotFoundException("Không tìm thấy giai đoạn chứa công việc này"));

        // 3 Tìm project chứa phase đó
        Project project = projectRepository.findFirstByPhases_Id(projectPhase.getId())
            .orElseThrow(() -> new DataNotFoundException("Không tìm thấy dự án chứa giai đoạn này"));

        // 4 Mapping DTOs
        ProjectTaskDTO projectTaskDTO = projectTaskDTOMapper.toDto(projectTask);
        projectTaskDTO.setProjectPhaseDTO(projectPhaseDTOMapper.toDto(projectPhase));
        projectTaskDTO.setProjectDTO(projectDTOMapper.toDto(project));

        return projectTaskDTO;
    }



    @Override
    public List<ProjectTaskDTO> findAllDTO() {
        return projectTaskDTOMapper.toDto(projectTaskRepository.findAll());
    }

    @Override
    public List<ProjectTask> findAll() {
        return projectTaskRepository.findAll();
    }


    @Override
    public ProjectTaskDTO delete(ObjectId id) {
        ProjectTask existingTask = projectTaskRepository.findById(id)
            .orElseThrow(() -> new DataNotFoundException("ProjectTask with ID " + id.toHexString() + " not found"));

        ProjectTaskDTO deletedTaskDTO = projectTaskDTOMapper.toDto(existingTask);

        projectTaskRepository.deleteById(id);

        return deletedTaskDTO;
    }


    @Override
    @Transactional
    public ProjectTaskDTO update(ObjectId projectTaskId, ProjectTaskDTO req) {
        ProjectTask existingTask = projectTaskRepository.findById(projectTaskId)
            .orElseThrow(() -> new DataNotFoundException("ProjectTask not found with id: " + projectTaskId));

        // Clone để giữ lại dữ liệu cũ
        ProjectTask oldTask = mongoTemplate.findById(projectTaskId, ProjectTask.class);

        projectTaskDTOMapper.partialUpdate(existingTask, req);

        // Ghi log thay đổi
        logTaskChanges(oldTask, existingTask);

        // Lưu thay đổi
        ProjectTask updatedTask = projectTaskRepository.save(existingTask);

        // Gán thông tin phase + project
        ProjectPhase projectPhase = projectPhaseRepository.findByTasks_Id(updatedTask.getId()).orElseThrow();
        Project project = projectRepository.findFirstByPhases_Id(projectPhase.getId()).orElseThrow();

        ProjectTaskDTO projectTaskDTO = projectTaskDTOMapper.toDto(updatedTask);
        projectTaskDTO.setProjectPhaseDTO(projectPhaseDTOMapper.toDto(projectPhase));
        projectTaskDTO.setProjectDTO(projectDTOMapper.toDto(project));

        return projectTaskDTO;
    }


    @Override
    public Page<ProjectTaskDTO> searchNormal(String keyword, String tab, String projectId, Pageable pageable) {
        Query query = new Query();
        List<Criteria> criteriaList = typeSearch(tab);

        if (keyword != null && !keyword.isBlank()) {
            String escaped = Pattern.quote(keyword);
            Pattern regex = Pattern.compile(escaped, Pattern.CASE_INSENSITIVE);

            criteriaList.add(new Criteria().orOperator(
                Criteria.where("name").regex(regex),
                Criteria.where("description").regex(regex),
                Criteria.where("assignUsers.fullName").regex(regex)
            ));
        }

        // Nếu user là ROLE_USER → chỉ đếm task thuộc project mà user là member
        User currentUser = userRepository.findByUserName(SecurityUtils.getCurrentUserLogin().orElseThrow())
            .orElseThrow();

        boolean isNormalUser = currentUser.getRole().getCode().equals(AuthoritiesConstants.USER);
        List<ObjectId> allowedTaskIds;
        if (isNormalUser && !Objects.equals(tab, ActiveTab.MY_TASK.getName())) {
            Query projectQuery = new Query(new Criteria().orOperator(
                Criteria.where("user_manager.$id").is(currentUser.getId()),
                Criteria.where("user_members.$id").is(currentUser.getId())
            ));
            projectQuery.fields().include("phases.tasks.id");

            List<Project> userProjects = mongoTemplate.find(projectQuery, Project.class);

            // Lấy danh sách ID của tất cả task trong các project đó
            allowedTaskIds = userProjects.stream()
                .map(Project::getPhases)
                .filter(Objects::nonNull)
                .flatMap(Collection::stream)
                .map(ProjectPhase::getTasks)
                .filter(Objects::nonNull)
                .flatMap(Collection::stream)
                .map(ProjectTask::getId)
                .distinct()
                .collect(Collectors.toList());

            if (allowedTaskIds.isEmpty()) {
                return Page.empty(pageable);
            }

            // Lọc các task nằm trong danh sách này
            criteriaList.add(Criteria.where("_id").in(allowedTaskIds));
        }

        if (Objects.equals(tab, ActiveTab.OVERDUE.getName())) {
            //endDate isBefore Date.now
            criteriaList.add(Criteria.where("endDate").lt(new Date()));
        }

        if (projectId != null) {
            Project project = mongoTemplate.findById(projectId, Project.class);
            if (project != null && project.getPhases() != null) {
                List<ObjectId> projectTaskIds = project.getPhases().stream()
                    .filter(Objects::nonNull)
                    .map(ProjectPhase::getTasks)
                    .filter(Objects::nonNull)
                    .flatMap(Collection::stream)
                    .map(ProjectTask::getId)
                    .filter(Objects::nonNull)
                    .collect(Collectors.toList());

                if (!projectTaskIds.isEmpty()) {
                    criteriaList.add(Criteria.where("_id").in(projectTaskIds));
                } else {
                    return Page.empty(pageable);
                }
            } else {
                return Page.empty(pageable);
            }
        }

        if (!criteriaList.isEmpty()) {
            query.addCriteria(new Criteria().andOperator(criteriaList.toArray(new Criteria[0])));
        }

        Query countQuery = new Query();
        if (!criteriaList.isEmpty()) {
            countQuery.addCriteria(new Criteria().andOperator(criteriaList.toArray(new Criteria[0])));
        }
        long total = mongoTemplate.count(countQuery, ProjectTask.class);

        // Nếu không có kết quả, trả về trang rỗng ngay lập tức
        if (total == 0) {
            return Page.empty(pageable);
        }

        query.with(pageable);

        List<ProjectTask> resultTasks = mongoTemplate.find(query, ProjectTask.class);
        List<ProjectTaskDTO> tasksDTOs = projectTaskDTOMapper.toDto(resultTasks);

        List<ObjectId> taskIds = resultTasks.stream()
            .map(task -> task.getId())
            .collect(Collectors.toList());

        List<Project> relatedProjects = this.findProjectsByTaskIds(taskIds);

        Map<String, Project> projectByTaskId = new HashMap<>();
        Map<String, ProjectPhase> phaseByTaskId = new HashMap<>();

        for (Project project : relatedProjects) {
            if (project.getPhases() != null) {
                for (ProjectPhase phase : project.getPhases()) {
                    if (phase.getTasks() != null) {
                        for (ProjectTask taskInPhase : phase.getTasks()) {
                            if (taskIds.contains(taskInPhase.getId())) {
                                projectByTaskId.put(taskInPhase.getId().toHexString(), project);
                                phaseByTaskId.put(taskInPhase.getId().toHexString(), phase);
                            }
                        }
                    }
                }
            }
        }

        tasksDTOs.forEach(task -> {
            Project project = projectByTaskId.get(task.getId());
            ProjectPhase phase = phaseByTaskId.get(task.getId());

            if (project != null && phase != null) {
                task.setProjectDTO(projectDTOMapper.toDtoResponseTask(project));
                task.setProjectPhaseDTO(projectPhaseDTOMapper.toDtoResponseTask(phase));
            }
        });

        return new PageImpl<>(tasksDTOs, pageable, total);
    }

    public List<Project> findProjectsByTaskIds(Collection<ObjectId> taskIds) {

        List<ProjectPhase> relatedPhases = projectPhaseRepository.findByTasks_IdIn(taskIds);

        if (relatedPhases.isEmpty()) {
            return Collections.emptyList();
        }

        List<ObjectId> phaseIds = relatedPhases.stream()
            .map(ProjectPhase::getId)
            .collect(Collectors.toList());


        return projectRepository.findByPhases_IdIn(phaseIds);
    }
//
//    @Override
//    public List<TaskCountDTO> countTasksByStatus() {
//        User currentUser = userRepository.findByUserName(
//            SecurityUtils.getCurrentUserLogin()
//                .orElseThrow(() -> new DataNotFoundException("Tên người dùng không tồn tại!"))
//        ).orElseThrow(() -> new DataNotFoundException("Người dùng không tồn tại!"));
//
//        // get công việc của project từ người đang đăng nhập hiện tại
//
//
//
//        Role userRole = currentUser.getRole();
//        List<TaskCountDTO> result = new ArrayList<>();
//
//        Date now = new Date();
//        Criteria criteria = new Criteria().andOperator(
//            Criteria.where("endDate").lt(now),
//            Criteria.where("taskStatus").ne(TaskStatus.COMPLETED.name())
//        );
//
//        if (Objects.equals(userRole.getCode(), AuthoritiesConstants.ADMIN)
//            || Objects.equals(userRole.getCode(), AuthoritiesConstants.VIEWER)) {
//            result.add(new TaskCountDTO(ALL_TASK, projectTaskRepository.count()));
//            result.addAll(projectTaskRepository.countTasksByStatus());
//        } else if (Objects.equals(userRole.getCode(), AuthoritiesConstants.USER)) {
//            //Tổng công việc cua du an
//            result.add(new TaskCountDTO(ALL_TASK, findAllTasksByUser(currentUser).size()));
//
//            // cach 1 : dugn monggo de query
//
//            long userTaskCount = mongoTemplate.count(
//                Query.query(Criteria.where("assign_users._id").is(currentUser.getId())),
//                ProjectTask.class
//            );
//
//            // cach 2: dung java
////            List<ProjectTask> projectTasks = projectTaskRepository.findAll().stream()
////                .filter(p -> p.getAssignUsers() != null &&
////                    p.getAssignUsers().stream()
////                        .anyMatch(u -> u.getId().equals(currentUser.getId())))
////                .toList();
////
////            result.add(new TaskCountDTO("ALL_TASK", projectTasks.size()));
//
//
//            criteria = new Criteria().andOperator(
//                criteria,
//                Criteria.where("assign_users._id").is(currentUser.getId())
//            );
//
//            result.add(new TaskCountDTO(MY_TASK_ASSIGNED, userTaskCount));
//            result.addAll(countTasksByStatusForUserInProject(currentUser));
//        } else if(Objects.equals(userRole.getCode(), AuthoritiesConstants.ROLE_PROJECT_MANAGEMENT)){
//            result.add(new TaskCountDTO(ALL_TASK, projectTaskRepository.count()));
//
//            long userTaskCount = mongoTemplate.count(
//                Query.query(Criteria.where("assign_users._id").is(currentUser.getId())),
//                ProjectTask.class
//            );
//
//            result.add(new TaskCountDTO(MY_TASK_ASSIGNED, userTaskCount));
//            result.addAll(projectTaskRepository.countTasksByStatus());
//        }
//
//        Query query = new Query(criteria);
//        long countOverdue = mongoTemplate.count(query, ProjectTask.class);
//        result.add(new TaskCountDTO(OVER_DUE, countOverdue));
//
//        return result;
//    }

    @Override
    public List<TaskCountDTO> countTasksByStatus() {
        // 1 Lấy người dùng hiện tại
        User currentUser = userRepository.findByUserName(
            SecurityUtils.getCurrentUserLogin()
                .orElseThrow(() -> new DataNotFoundException("Tên người dùng không tồn tại!"))
        ).orElseThrow(() -> new DataNotFoundException("Người dùng không tồn tại!"));

        Role userRole = currentUser.getRole();
        List<TaskCountDTO> result = new ArrayList<>();

        // 2 Đếm công việc quá hạn (chưa hoàn thành)
        Date now = new Date();
        Criteria overdueCriteria = new Criteria().andOperator(
            Criteria.where("endDate").lt(now),
            Criteria.where("taskStatus").ne(TaskStatus.COMPLETED.name())
        );

        // 3 Phân quyền
        if (isAdmin(userRole) || isViewer(userRole)) {
            // Admin / Viewer: thấy tất cả
            result.add(new TaskCountDTO(ALL_TASK, projectTaskRepository.count()));
            result.addAll(projectTaskRepository.countTasksByStatus());
        }

        else if (isProjectManager(userRole)) {
            // Quản lý dự án: thấy toàn bộ, có thêm thống kê công việc cá nhân
            result.add(new TaskCountDTO(ALL_TASK, projectTaskRepository.count()));
            long myTasks = countUserAssignedTasks(currentUser.getId());
            result.add(new TaskCountDTO(MY_TASK_ASSIGNED, myTasks));
            result.addAll(projectTaskRepository.countTasksByStatus());
        }

        else if (isUser(userRole)) {
            //  Nhân viên: chỉ xem công việc của dự án mình & công việc được giao
            int projectTaskCount = findAllTasksByUser(currentUser).size();
            long myTasks = countUserAssignedTasks(currentUser.getId());

            result.add(new TaskCountDTO(ALL_TASK, projectTaskCount));
            result.add(new TaskCountDTO(MY_TASK_ASSIGNED, myTasks));
            result.addAll(countTasksByStatusForUserInProject(currentUser));

            // Lọc công việc quá hạn theo user
            overdueCriteria = new Criteria().andOperator(
                overdueCriteria,
                Criteria.where("assign_users._id").is(currentUser.getId())
            );
        }

        // 4 Đếm công việc quá hạn
        long countOverdue = mongoTemplate.count(new Query(overdueCriteria), ProjectTask.class);
        result.add(new TaskCountDTO(OVER_DUE, countOverdue));

        return result;
    }


    private boolean isAdmin(Role role) {
        return Objects.equals(role.getCode(), AuthoritiesConstants.ADMIN);
    }

    private boolean isViewer(Role role) {
        return Objects.equals(role.getCode(), AuthoritiesConstants.VIEWER);
    }

    private boolean isUser(Role role) {
        return Objects.equals(role.getCode(), AuthoritiesConstants.USER);
    }

    private boolean isProjectManager(Role role) {
        return Objects.equals(role.getCode(), AuthoritiesConstants.ROLE_PROJECT_MANAGEMENT);
    }

    private long countUserAssignedTasks(ObjectId userId) {
        return mongoTemplate.count(
            Query.query(Criteria.where("assign_users._id").is(userId)),
            ProjectTask.class
        );
    }



    /**
     * Lấy tất cả các task cùng với thông tin Project và ProjectPhase, có hỗ trợ phân trang.
     * Bắt đầu từ collection `cl_project` và join xuống các collection con.
     *
     * @param pageable Thông tin phân trang.
     * @return Một trang các ProjectTaskDTO.
     */
    public Page<ProjectTaskDTO> getAllTasksWithPhaseAndProjectPaginated(
        Pageable pageable,
        String filter,
        String username
    ) {
        // 1. Join phases
        LookupOperation lookupPhases = LookupOperation.newLookup()
            .from("cl_project_phase")
            .localField("phases")
            .foreignField("_id")
            .as("phases_full");

        // 2. Unwind phases
        UnwindOperation unwindPhases = unwind("phases_full");

        // 3. Join tasks
        LookupOperation lookupTasks = LookupOperation.newLookup()
            .from("cl_project_task")
            .localField("phases_full.tasks")
            .foreignField("_id")
            .as("tasks_full");

        // 4. Unwind tasks
        UnwindOperation unwindTasks = unwind("tasks_full");

        // 5. Optional filter conditions
        List<AggregationOperation> matchOps = new ArrayList<>();

        if ("overdue".equalsIgnoreCase(filter)) {
            matchOps.add(match(Criteria.where("tasks_full.endDate")
                .lt(new Date())
                .and("tasks_full.taskStatus").ne("COMPLETED")));
        }

        if ("my-tasks".equalsIgnoreCase(filter) && username != null) {
            matchOps.add(match(Criteria.where("tasks_full.assignUsers.username").is(username)));
        }

        // 6. Projection
        ProjectionOperation projectStage = project()
            .and("tasks_full").as("task")
            .and("phases_full._id").as("phase._id")
            .and("phases_full.name").as("phase.name")
            .and("$$ROOT._id").as("project._id")
            .and("$$ROOT.name").as("project.name")
            .andExclude("_id");

        // 7. Pagination
        SkipOperation skip = skip(pageable.getOffset());
        LimitOperation limit = limit(pageable.getPageSize());

        // --- Build aggregation ---
        List<AggregationOperation> pipeline = new ArrayList<>();
        pipeline.add(lookupPhases);
        pipeline.add(unwindPhases);
        pipeline.add(lookupTasks);
        pipeline.add(unwindTasks);
        pipeline.addAll(matchOps);   // thêm filter nếu có
        pipeline.add(projectStage);
        pipeline.add(skip);
        pipeline.add(limit);

        Aggregation aggregation = newAggregation(pipeline);

        List<Document> mappedResults = mongoTemplate
            .aggregate(aggregation, "cl_project", Document.class)
            .getMappedResults();

        List<ProjectTaskDTO> taskDTOs = mappedResults.stream()
            .map(this::mapDocumentToProjectTaskDTO)
            .collect(Collectors.toList());

        // --- Count aggregation ---
        List<AggregationOperation> countPipeline = new ArrayList<>();
        countPipeline.add(lookupPhases);
        countPipeline.add(unwindPhases);
        countPipeline.add(lookupTasks);
        countPipeline.add(unwindTasks);
        countPipeline.addAll(matchOps); // filter giống pipeline chính
        countPipeline.add(group("tasks_full._id"));
        countPipeline.add(count().as("total"));

        Aggregation countAggregation = newAggregation(countPipeline);

        List<Document> countResult = mongoTemplate
            .aggregate(countAggregation, "cl_project", Document.class)
            .getMappedResults();

        long total = countResult.isEmpty() ? 0 : ((Number) countResult.get(0).get("total")).longValue();

        return new PageImpl<>(taskDTOs, pageable, total);
    }


    private ProjectTaskDTO mapDocumentToProjectTaskDTO(Document doc) {
        Document taskDoc = doc.get("task", Document.class);
        Document phaseDoc = doc.get("phase", Document.class);
        Document projectDoc = doc.get("project", Document.class);

        ProjectTask task = mongoTemplate.getConverter().read(ProjectTask.class, taskDoc);
        ProjectTaskDTO taskDTO = projectTaskDTOMapper.toDto(task);

        // 2. Tạo ProjectPhaseDTO chỉ với id và name
        if (phaseDoc != null) {
            ProjectPhaseDTO phaseDTO = new ProjectPhaseDTO();
            // Lấy ID và chuyển thành String. ObjectId là kiểu phổ biến nhất cho _id.
            phaseDTO.setId(phaseDoc.getObjectId("_id").toString());
            phaseDTO.setName(phaseDoc.getString("name"));
            taskDTO.setProjectPhaseDTO(phaseDTO);
        }

        // 3. Tạo ProjectDTO chỉ với id và name
        if (projectDoc != null) {
            ProjectDTO projectDTO = new ProjectDTO();
            projectDTO.setId(projectDoc.getObjectId("_id").toString());
            projectDTO.setName(projectDoc.getString("name"));
            taskDTO.setProjectDTO(projectDTO);
        }

        return taskDTO;
    }

    private List<Criteria> typeSearch(String tab) {
        List<Criteria> criteriaList = new ArrayList<>();
        String username = SecurityUtils.getCurrentUserLogin().orElseThrow(() -> new UsernameNotFoundException("User không tồn tại"));

        if (Objects.equals(tab, ActiveTab.MY_TASK.getName())) {
            //search voi username trong assignUsers.username
            criteriaList.add(Criteria.where("assignUsers.username").is(username));
        }

        return criteriaList;
    }


    //comments
    @Override
    public List<DiscussTask> getComments(ObjectId taskId) {
        ProjectTask task = projectTaskRepository.findById(taskId)
            .orElseThrow(() -> new RuntimeException("Task not found"));
        return task.getComments();
    }

    @Override
    public ProjectTask addComment(ObjectId taskId, DiscussTask comment) {
        ProjectTask task = projectTaskRepository.findById(taskId)
            .orElseThrow(() -> new RuntimeException("Task not found"));

        comment.setCreatedAt(new Date());
        task.getComments().add(comment);
        return projectTaskRepository.save(task);
    }

    @Override
    public ProjectTask deleteComment(ObjectId taskId, String commentId) {
        ProjectTask task = projectTaskRepository.findById(taskId)
            .orElseThrow(() -> new RuntimeException("Task not found"));

        task.getComments().removeIf(c -> c.getId().equals(commentId));
        return projectTaskRepository.save(task);
    }


    // ========== USER TASK ACTIVITIES ==========

    @Override
    public List<UserTaskActivity> getUserTaskActivities(String taskId) {
        ProjectTask task = projectTaskRepository.findById(new ObjectId(taskId))
            .orElseThrow(() -> new RuntimeException("Task not found"));
        return task.getUserTaskActivities();
    }

    @Override
    public ProjectTask addUserTaskActivity(String taskId, UserTaskActivity activity) {
        ProjectTask task = projectTaskRepository.findById(new ObjectId(taskId))
            .orElseThrow(() -> new RuntimeException("Task not found"));

        task.getUserTaskActivities().add(activity);
        return projectTaskRepository.save(task);
    }

    private void logTaskChanges(ProjectTask oldTask, ProjectTask newTask) {
        String currentUser = SecurityUtils.getCurrentUserLogin().orElse("Unknown User");

        List<UserTaskActivity> activities = new ArrayList<>();

        if (!Objects.equals(oldTask.getName(), newTask.getName())) {
            activities.add(UserTaskActivity.builder()
                .fullName(currentUser)
                .action(String.format("Đổi tên công việc từ '%s' ➜ '%s'", oldTask.getName(), newTask.getName()))
                .createdAt(new Date())
                .build());
        }

        if (!Objects.equals(oldTask.getTaskStatus(), newTask.getTaskStatus())) {
            activities.add(UserTaskActivity.builder()
                .fullName(currentUser)
                .action(String.format("Cập nhật trạng thái từ '%s' ➜ '%s'",
                    oldTask.getTaskStatus().getLabel(), newTask.getTaskStatus().getLabel()))
                .createdAt(new Date())
                .build());
        }

        if (!Objects.equals(oldTask.getPriority(), newTask.getPriority())) {
            activities.add(UserTaskActivity.builder()
                .fullName(currentUser)
                .action(String.format("Thay đổi độ ưu tiên từ '%s' ➜ '%s'",
                    oldTask.getPriority().getLabel(), newTask.getPriority().getLabel()))
                .createdAt(new Date())
                .build());
        }

        if (!Objects.equals(oldTask.getProgress(), newTask.getProgress())) {
            activities.add(UserTaskActivity.builder()
                .fullName(currentUser)
                .action(String.format("Cập nhật tiến độ từ %.2f%% ➜ %.2f%%",
                    oldTask.getProgress(), newTask.getProgress()))
                .createdAt(new Date())
                .build());
        }

        // --- 5. Danh sách tài liệu (documentChecklist) ---
        List<DocumentChecklistItem> oldDocs = Optional.ofNullable(oldTask.getDocumentChecklist()).orElse(List.of());
        List<DocumentChecklistItem> newDocs = Optional.ofNullable(newTask.getDocumentChecklist()).orElse(List.of());

// Dùng Map để so sánh theo tên
        Map<String, DocumentChecklistItem> oldMap = oldDocs.stream()
            .collect(Collectors.toMap(DocumentChecklistItem::getName, d -> d, (a, b) -> a));
        Map<String, DocumentChecklistItem> newMap = newDocs.stream()
            .collect(Collectors.toMap(DocumentChecklistItem::getName, d -> d, (a, b) -> a));

// --- 5.1 Các mục bị xóa ---
        for (DocumentChecklistItem oldDoc : oldDocs) {
            if (newMap.values().stream().noneMatch(d -> Objects.equals(d.getName(), oldDoc.getName()))) {
                activities.add(UserTaskActivity.builder()
                    .fullName(currentUser)
                    .action("Xóa tài liệu: " + oldDoc.getName())
                    .createdAt(new Date())
                    .build());
            }
        }

// --- 5.2 Các mục mới thêm ---
        for (DocumentChecklistItem newDoc : newDocs) {
            if (oldMap.values().stream().noneMatch(d -> Objects.equals(d.getName(), newDoc.getName()))) {
                activities.add(UserTaskActivity.builder()
                    .fullName(currentUser)
                    .action("Thêm tài liệu: " + newDoc.getName())
                    .createdAt(new Date())
                    .build());
            }
        }

// --- 5.3 Phát hiện đổi tên ---
        int minSize = Math.min(oldDocs.size(), newDocs.size());

// --- 5.4 Cập nhật trạng thái hoàn thành (isCompleted) ---
        for (int i = 0; i < minSize; i++) {
            DocumentChecklistItem oldDoc = oldDocs.get(i);
            DocumentChecklistItem newDoc = newDocs.get(i);

            if (!Objects.equals(oldDoc.getIsCompleted(), newDoc.getIsCompleted())) {
                activities.add(UserTaskActivity.builder()
                    .fullName(currentUser)
                    .action(String.format("Đã cập nhật file pháp quy cho tài liệu '%s'",
                        newDoc.getName()))
                    .createdAt(new Date())
                    .build());
            }
        }

        if (!activities.isEmpty()) {
            if (newTask.getUserTaskActivities() == null) {
                newTask.setUserTaskActivities(new ArrayList<>());
            }
            newTask.getUserTaskActivities().addAll(activities);
        }
    }

    public List<ProjectTask> findAllTasksByUser(User user) {
        if (user == null || user.getId() == null) {
            log.warn("User rỗng hoặc chưa có ID");
            return List.of();
        }

        //  Tìm tất cả Project mà user nằm trong user_members
        Query projectQuery = new Query(Criteria.where("user_members.$id").is(user.getId()));
        List<Project> projects = mongoTemplate.find(projectQuery, Project.class);

        if (projects.isEmpty()) {
            log.info("Không có project nào chứa user {}", user.getUsername());
            return List.of();
        }

        // 2 Lấy toàn bộ phase IDs
        List<String> phaseIds = projects.stream()
            .filter(p -> p.getPhases() != null)
            .flatMap(p -> p.getPhases().stream())
            .map(phase -> phase.getId().toHexString())
            .collect(Collectors.toList());

        if (phaseIds.isEmpty()) {
            log.info("Không có phase nào trong các project của user {}", user.getUsername());
            return List.of();
        }

        // 3 Tìm các Phase theo ID (vì DocumentReference không auto fetch)
        Query phaseQuery = new Query(Criteria.where("_id").in(phaseIds));
        List<ProjectPhase> phases = mongoTemplate.find(phaseQuery, ProjectPhase.class);

        // 4 Gom tất cả tasks từ các phases
        List<ProjectTask> allTasks = new ArrayList<>();
        for (ProjectPhase phase : phases) {
            if (phase.getTasks() != null) {
                allTasks.addAll(phase.getTasks());
            }
        }

        log.info("Tổng số task tìm thấy cho user {}: {}", user.getUsername(), allTasks.size());
        return allTasks;
    }


    private List<TaskCountDTO> countTasksByStatusForUserInProject(User user) {
        List<ProjectTask> tasks = findAllTasksByUser(user);

        Map<TaskStatus, Long> grouped = tasks.stream()
            .collect(Collectors.groupingBy(ProjectTask::getTaskStatus, Collectors.counting()));

        List<TaskCountDTO> result = Arrays.stream(TaskStatus.values())
            .map(status -> new TaskCountDTO(status.name(), grouped.getOrDefault(status, 0L)))
            .toList();

        log.info(" Tổng hợp trạng thái công việc cho user {}: {}", user.getUsername(), result);
        return result;
    }



}

