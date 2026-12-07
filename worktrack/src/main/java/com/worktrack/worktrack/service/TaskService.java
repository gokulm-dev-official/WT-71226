package com.worktrack.worktrack.service;

import java.util.List;
import java.util.Set;

import org.springframework.stereotype.Service;

import com.worktrack.worktrack.entity.Employee;
import com.worktrack.worktrack.entity.Task;
import com.worktrack.worktrack.exception.BadRequestException;
import com.worktrack.worktrack.exception.ResourceNotFoundException;
import com.worktrack.worktrack.repository.EmployeeRepository;
import com.worktrack.worktrack.repository.TaskRepository;

@Service
public class TaskService {
    private static final Set<String> VALID_STATUSES = Set.of("PENDING", "IN_PROGRESS", "COMPLETED");

    private final TaskRepository taskRepository;
    private final EmployeeRepository employeeRepository;

    public TaskService(TaskRepository taskRepository, EmployeeRepository employeeRepository){
        this.taskRepository = taskRepository;
        this.employeeRepository = employeeRepository;
    }

    public List<Task> getAllTasks(){
        return taskRepository.findAll();
    }

    public List<Task> getRecentTasks(){
        return taskRepository.findTop5ByOrderByIdDesc();
    }

    public Task getTaskById(Long id){
        return taskRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + id));
    }

    public Task createTask(Task task){
        validateTask(task);
        Employee employee = resolveEmployee(task);

        task.setTitle(task.getTitle().trim());
        task.setDescription(task.getDescription() != null ? task.getDescription().trim() : "");
        task.setStatus(normalizeStatus(task.getStatus()));
        task.setAssignedEmployee(employee);
        return taskRepository.save(task);
    }

    public Task updateTask(Long id, Task updatedTask){
        validateTask(updatedTask);
        Task existingTask = getTaskById(id);
        Employee employee = resolveEmployee(updatedTask);

        existingTask.setTitle(updatedTask.getTitle().trim());
        existingTask.setDescription(updatedTask.getDescription() != null ? updatedTask.getDescription().trim() : "");
        existingTask.setStatus(normalizeStatus(updatedTask.getStatus()));
        existingTask.setAssignedEmployee(employee);
        return taskRepository.save(existingTask);
    }

    public void deleteTask(Long id){
        Task task = getTaskById(id);
        taskRepository.delete(task);
    }

    private void validateTask(Task task) {
        if (task == null) {
            throw new BadRequestException("Task details are required.");
        }
        if (task.getTitle() == null || task.getTitle().trim().isEmpty()) {
            throw new BadRequestException("Task title is required.");
        }
        if (task.getAssignedEmployee() == null || task.getAssignedEmployee().getId() == null) {
            throw new BadRequestException("An assigned employee is required.");
        }
        String status = normalizeStatus(task.getStatus());
        if (!VALID_STATUSES.contains(status)) {
            throw new BadRequestException("Invalid task status. Allowed values: PENDING, IN_PROGRESS, COMPLETED.");
        }
    }

    private String normalizeStatus(String status) {
        if (status == null || status.trim().isEmpty()) {
            return "PENDING";
        }
        return status.trim().toUpperCase();
    }

    private Employee resolveEmployee(Task task) {
        Long employeeId = task.getAssignedEmployee().getId();
        return employeeRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Assigned employee not found with id: " + employeeId));
    }
}
