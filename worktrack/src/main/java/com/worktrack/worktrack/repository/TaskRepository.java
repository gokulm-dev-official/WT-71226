package com.worktrack.worktrack.repository;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.worktrack.worktrack.entity.Task;

public interface TaskRepository extends JpaRepository<Task, Long>{
    long countByStatus(String status);
    List<Task> findTop5ByOrderByIdDesc();
    boolean existsByAssignedEmployeeId(Long employeeId);
}
