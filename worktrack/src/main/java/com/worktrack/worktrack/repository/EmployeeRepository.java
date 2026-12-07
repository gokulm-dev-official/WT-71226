package com.worktrack.worktrack.repository;

import org.springframework.data.jpa.repository.JpaRepository;

import com.worktrack.worktrack.entity.Employee;

public interface EmployeeRepository extends JpaRepository<Employee, Long> {
    
}
