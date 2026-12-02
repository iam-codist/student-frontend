# Spring Data JPA, Hibernate, and CRUD

[Course roadmap](README.md) · Previous: [Spring Boot and REST](spring-boot-and-rest-apis.md) · Next: [Security and exceptions](spring-security-and-exception-handling.md)

## What persistence is

An in-memory list exists while the server runs. PostgreSQL stores data so it can be read again after a restart. **JPA** defines how Java objects map to database tables. **Hibernate** implements that mapping. **Spring Data JPA** builds repository methods, such as `findById` and `save`, on top of it. **CRUD** means create, read, update, and delete.

## 1. Create a scratch database

Keep using your `student-lab` backend. Create a separate PostgreSQL database called `student_lab` with `student_app` as the owner. Use the commands for your installation once.

**Windows PowerShell** with the installer’s administrator account:

~~~powershell
createuser -h localhost -U postgres --pwprompt student_app
createdb -h localhost -U postgres --owner=student_app student_lab
~~~

**macOS Homebrew**, where your local OS user is the PostgreSQL administrator:

~~~bash
createuser --pwprompt student_app
createdb --owner=student_app student_lab
~~~

**Ubuntu** with its default local PostgreSQL administrator:

~~~bash
sudo -u postgres createuser --pwprompt student_app
sudo -u postgres createdb --owner=student_app student_lab
~~~

If the role already exists, reuse it and create only the database. Test the application user’s connection, then type `\q` to exit.

~~~sh
psql -X -h localhost -U student_app -d student_lab
~~~

## 2. Add the database dependencies and settings

Stop Spring Boot. Add these two dependencies inside the existing `<dependencies>` block in `pom.xml` and reload the Maven project in your IDE.

~~~xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-data-jpa</artifactId>
</dependency>
<dependency>
    <groupId>org.postgresql</groupId>
    <artifactId>postgresql</artifactId>
    <scope>runtime</scope>
</dependency>
~~~

Add the following to `src/main/resources/application.properties` in the scratch project.

~~~properties
spring.config.import=optional:file:.env[.properties]
spring.datasource.url=jdbc:postgresql://localhost:5432/student_lab
spring.datasource.username=student_app
spring.datasource.password=${LAB_DB_PASSWORD}
spring.jpa.hibernate.ddl-auto=update
~~~

In the scratch folder beside `pom.xml`, create `.env` and set `LAB_DB_PASSWORD` to the database password you chose. Check that Git ignores the file with `git check-ignore .env`. The scratch lab uses `ddl-auto=update` so Hibernate can create a practice table. The finished portal applies versioned SQL migrations and uses `ddl-auto=validate` to verify the schema at startup. [Spring Boot database initialization](https://docs.spring.io/spring-boot/how-to/data-initialization.html) · [Portal migration script](https://github.com/iam-codist/demo/blob/main/db/migrate.sql)

## 3. Map a Java entity and create a repository

Create `Student.java` in `src/main/java/com/example/studentlab/`. The `@Id` marks the primary key. In this lab the person creating the record provides that ID.

~~~java
package com.example.studentlab;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "students")
public class Student {
    @Id
    private Integer id;

    @Column(nullable = false)
    private String name;

    @Column(nullable = false)
    private String department;

    @Column(name = "roll_number", nullable = false, unique = true)
    private String rollNumber;

    protected Student() {}

    public Student(Integer id, String name, String department, String rollNumber) {
        this.id = id;
        update(name, department, rollNumber);
    }

    public void update(String name, String department, String rollNumber) {
        this.name = name;
        this.department = department;
        this.rollNumber = rollNumber;
    }

    public Integer getId() { return id; }
    public String getName() { return name; }
    public String getDepartment() { return department; }
    public String getRollNumber() { return rollNumber; }
}
~~~

In the same package, create `StudentRepository.java`. Spring Data supplies operations for the `Student` entity and its `Integer` key.

~~~java
package com.example.studentlab;

import org.springframework.data.jpa.repository.JpaRepository;

public interface StudentRepository extends JpaRepository<Student, Integer> {}
~~~

## 4. Replace the sample list with CRUD operations

Replace the earlier `StudentController.java` with this version. It accepts a small request DTO and reads or writes through the repository. This scratch model contains academic fields that can be shown in its response. The complete portal maps entities to response DTOs.

~~~java
package com.example.studentlab;

import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

@RestController
@RequestMapping("/api/students")
public class StudentController {
    record StudentInput(Integer id, String name, String department, String rollNumber) {}

    private final StudentRepository students;

    public StudentController(StudentRepository students) {
        this.students = students;
    }

    @GetMapping
    public List<Student> list() {
        return students.findAll();
    }

    @GetMapping("/{id}")
    public Student read(@PathVariable Integer id) {
        return findStudent(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Student create(@RequestBody StudentInput input) {
        if (input.id() == null || input.id() <= 0) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Use a positive ID");
        }
        validate(input);
        if (students.existsById(input.id())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Student ID already exists");
        }
        return students.save(new Student(input.id(), input.name(), input.department(), input.rollNumber()));
    }

    @PutMapping("/{id}")
    public Student update(@PathVariable Integer id, @RequestBody StudentInput input) {
        validate(input);
        Student student = findStudent(id);
        student.update(input.name(), input.department(), input.rollNumber());
        return students.save(student);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Integer id) {
        students.delete(findStudent(id));
    }

    private Student findStudent(Integer id) {
        return students.findById(id).orElseThrow(
                () -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Student not found"));
    }

    private void validate(StudentInput input) {
        for (String field : new String[]{input.name(), input.department(), input.rollNumber()}) {
            if (field == null || field.isBlank() || field.length() > 255) {
                throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Provide all student fields");
            }
        }
    }
}
~~~

## 5. Exercise each endpoint

Restart Spring Boot. Create `student.json` in your scratch backend root.

~~~json
{"id":101,"name":"Arun","department":"CSE","rollNumber":"LAB101"}
~~~

From that folder, run these commands. On Windows PowerShell, replace `curl` with `curl.exe`.

~~~sh
curl -i -X POST -H "Content-Type: application/json" --data-binary "@student.json" http://localhost:8080/api/students
curl -i http://localhost:8080/api/students/101
~~~

Expect **201**, then **200**. Restart Spring Boot and repeat the GET. Use `SELECT id, name, department, roll_number FROM students;` in `psql` on `student_lab` to see the persisted row.

Edit the department in `student.json` and run:

~~~sh
curl -i -X PUT -H "Content-Type: application/json" --data-binary "@student.json" http://localhost:8080/api/students/101
curl -i -X DELETE http://localhost:8080/api/students/101
curl -i http://localhost:8080/api/students/101
~~~

Expect **200**, **204**, then **404**. Run the POST again to restore the sample row for later lessons.

### Where we use it

The portal’s service validates requests, coordinates updates, and maps results. The repository also supports lookups by department and roll number. [Student entity](https://github.com/iam-codist/demo/blob/main/src/main/java/com/example/demo/model/Student.java) · [StudentRepository](https://github.com/iam-codist/demo/blob/main/src/main/java/com/example/demo/repository/StudentRepository.java) · [StudentService](https://github.com/iam-codist/demo/blob/main/src/main/java/com/example/demo/service/StudentService.java)

**Checkpoint:** Explain the path from JSON to the controller, repository, and database. Show that the same record comes back after a restart.
