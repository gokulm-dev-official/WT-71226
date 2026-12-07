package com.worktrack.worktrack.service;

import java.util.HashMap;
import java.util.Map;

import org.springframework.stereotype.Service;

import com.worktrack.worktrack.repository.EmployeeRepository;
import com.worktrack.worktrack.repository.TaskRepository;

@Service
public class DashboardService {
    private final EmployeeRepository employeeRepository;
    private final TaskRepository taskRepository;

    public DashboardService(EmployeeRepository employeeRepository, TaskRepository taskRepository){
        this.employeeRepository = employeeRepository;
        this.taskRepository = taskRepository;
    }

    public Map<String,Long> getDashboardStats(){
        Map<String,Long> stats = new HashMap<>();
        stats.put("totalEmployees", employeeRepository.count());
        stats.put("totalTasks", taskRepository.count());
        stats.put("pendingTasks",taskRepository.countByStatus("PENDING"));
        stats.put("inProgressTasks",taskRepository.countByStatus("IN_PROGRESS"));
        stats.put("completedTasks", taskRepository.countByStatus("COMPLETED"));

        return stats;
    }
}
