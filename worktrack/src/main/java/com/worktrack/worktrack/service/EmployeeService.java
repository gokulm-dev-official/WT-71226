package com.worktrack.worktrack.service;

import java.util.List;
import java.util.regex.Pattern;

import org.springframework.stereotype.Service;

import com.worktrack.worktrack.entity.Employee;
import com.worktrack.worktrack.exception.BadRequestException;
import com.worktrack.worktrack.exception.ConflictException;
import com.worktrack.worktrack.exception.ResourceNotFoundException;
import com.worktrack.worktrack.repository.EmployeeRepository;
import com.worktrack.worktrack.repository.TaskRepository;

@Service
public class EmployeeService {
    private static final Pattern EMAIL_PATTERN = Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");

    private final EmployeeRepository employeeRepository;
    private final TaskRepository taskRepository;

    public EmployeeService(EmployeeRepository employeeRepository, TaskRepository taskRepository){
        this.employeeRepository = employeeRepository;
        this.taskRepository = taskRepository;
    }

    public List<Employee> getAllEmployee(){
        return employeeRepository.findAll();
    }

    public Employee saveEmployee(Employee employee){
        validateEmployee(employee);
        employee.setName(employee.getName().trim());
        employee.setEmail(employee.getEmail().trim());
        employee.setDepartment(employee.getDepartment().trim());
        return employeeRepository.save(employee);
    }

    public Employee getEmployeeById(Long id){
        return employeeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found with id: " + id));
    }

    public Employee updateEmployee(Long id, Employee updatedEmployee){
        validateEmployee(updatedEmployee);
        Employee existingEmployee = getEmployeeById(id);

        existingEmployee.setName(updatedEmployee.getName().trim());
        existingEmployee.setEmail(updatedEmployee.getEmail().trim());
        existingEmployee.setDepartment(updatedEmployee.getDepartment().trim());
        existingEmployee.setSalary(updatedEmployee.getSalary());

        return employeeRepository.save(existingEmployee);
    }

    public void deleteEmployee(Long id){
        Employee employee = getEmployeeById(id);
        if (taskRepository.existsByAssignedEmployeeId(id)) {
            throw new ConflictException("Cannot delete employee because they have assigned tasks. Reassign or delete their tasks first.");
        }
        employeeRepository.delete(employee);
    }

    private void validateEmployee(Employee employee) {
        if (employee == null) {
            throw new BadRequestException("Employee details are required.");
        }
        if (employee.getName() == null || employee.getName().trim().isEmpty()) {
            throw new BadRequestException("Employee name is required.");
        }
        if (employee.getEmail() == null || !EMAIL_PATTERN.matcher(employee.getEmail().trim()).matches()) {
            throw new BadRequestException("A valid employee email is required.");
        }
        if (employee.getDepartment() == null || employee.getDepartment().trim().isEmpty()) {
            throw new BadRequestException("Employee department is required.");
        }
        if (employee.getSalary() <= 0) {
            throw new BadRequestException("Employee salary must be greater than 0.");
        }
    }
}
