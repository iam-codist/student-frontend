# Spring Boot and REST APIs

[Course roadmap](README.md) · Previous: [Java and Maven](java-and-maven-fundamentals.md) · Next: [JPA, Hibernate, and CRUD](spring-data-jpa-hibernate-and-crud.md)

## What Spring Boot does

Spring Boot starts a Java application with a web server and configures common services based on the project’s dependencies. A **controller** handles HTTP requests. A **REST API** exposes resources at URLs. The HTTP method expresses the action, the status reports the result, and a JSON body can carry data.

## 1. Create and initialize the backend

1. Open Spring Initializr. Pick **Maven**, **Java**, **Jar**, and **Java 21**. Prefer the stable Spring Boot version used by the course repository if it is offered, or a stable Spring Boot 4.x release. Add only **Spring Web** at this point. [Spring Initializr](https://start.spring.io/) · [Course backend POM](https://github.com/iam-codist/demo/blob/main/pom.xml)
2. Set group `com.example`, artifact `student-lab`, and package name `com.example.studentlab`. Download and extract the project into your `fullstack-lab` workspace.
3. Open the folder containing `pom.xml` in your chosen IDE. In the terminal run `./mvnw -v` or `.\mvnw.cmd -v` and confirm it uses Java 21.
4. Initialize Git inside `student-lab` with `git init`. Open the generated `StudentLabApplication.java` under `src/main/java/com/example/studentlab/`. Its `main` method starts Spring Boot. Add `.env` to the generated `.gitignore` before creating local settings later.

## 2. Create your first controller

In `src/main/java/com/example/studentlab/`, create `HelloController.java`.

~~~java
package com.example.studentlab;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HelloController {
    @GetMapping("/hello")
    public String hello(@RequestParam(defaultValue = "student") String name) {
        return "Hello, " + name;
    }
}
~~~

Run `./mvnw spring-boot:run` on macOS/Linux or `.\mvnw.cmd spring-boot:run` in PowerShell. Open [the greeting endpoint](http://localhost:8080/hello?name=Arun) and check for `Hello, Arun`. The text after `?` is a **query parameter**. Change the greeting message in Java, save, stop the server with **Ctrl+C**, and start it again to see your edit.

## 3. Return JSON from a REST endpoint

Create `StudentController.java` in the same package.

~~~java
package com.example.studentlab;

import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class StudentController {
    record StudentResponse(int id, String name, String department, String rollNumber) {}

    @GetMapping("/api/students")
    public List<StudentResponse> list() {
        return List.of(new StudentResponse(101, "Arun", "CSE", "LAB101"));
    }
}
~~~

Restart Spring Boot. Run `curl -i http://localhost:8080/api/students` on macOS/Linux or `curl.exe -i http://localhost:8080/api/students` in PowerShell. Check for **200 OK**, a JSON content type, and this body.

~~~json
[{"id":101,"name":"Arun","department":"CSE","rollNumber":"LAB101"}]
~~~

| Method and path | Meaning | Typical success |
| --- | --- | --- |
| `GET /api/students` | List students | `200 OK` |
| `GET /api/students/101` | Read one student by ID | `200 OK` |
| `POST /api/students` | Create a student from a JSON body | `201 Created` |
| `PUT /api/students/101` | Replace the editable fields of student 101 | `200 OK` |
| `DELETE /api/students/101` | Delete the record | `204 No Content` |

You’ll implement the last four operations in the persistence lesson. An ID inside the URL is a **path variable**. A filter such as `?department=CSE` is a **query parameter**.

### Where we use it

The classroom backend follows the same HTTP paths. Its controller delegates work to a service and returns DTOs. Its homepage also shows Spring MVC’s template rendering. [StudentRestController.java](https://github.com/iam-codist/demo/blob/main/src/main/java/com/example/demo/controller/StudentRestController.java) · [HomeController.java](https://github.com/iam-codist/demo/blob/main/src/main/java/com/example/demo/controller/HomeController.java)

**Checkpoint:** Add a second sample student, restart the app, and verify the JSON contains two objects. Change the default name for `/hello` and confirm that `/hello` without a query parameter uses your edit.
