# Spring Security and Exception Handling

[Course roadmap](README.md) · Previous: [JPA, Hibernate, and CRUD](spring-data-jpa-hibernate-and-crud.md) · Next: [JavaScript fundamentals and the DOM](javascript-fundamentals-and-dom.md)

## Exceptions and error responses

An **exception** tells Java that an operation failed. A controller can map a failure to a meaningful HTTP status. For example, a missing record should produce `404` so the frontend can show the right message. **Global exception handling** puts common rules in one place with `@RestControllerAdvice`.

### Make a missing-record error readable

In the scratch backend, create `StudentMissingException.java` in `src/main/java/com/example/studentlab/`.

~~~java
package com.example.studentlab;

public class StudentMissingException extends RuntimeException {
    public StudentMissingException(Integer id) {
        super("Student " + id + " was not found");
    }
}
~~~

In `StudentController.java`, replace only the body of `findStudent` with:

~~~java
return students.findById(id).orElseThrow(() -> new StudentMissingException(id));
~~~

Create `ApiExceptionHandler.java` in that same package.

~~~java
package com.example.studentlab;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ApiExceptionHandler {
    @ExceptionHandler(StudentMissingException.class)
    ProblemDetail missing(StudentMissingException error) {
        return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, error.getMessage());
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    ProblemDetail conflict() {
        return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT,
                "The record conflicts with an existing entry");
    }
}
~~~

Restart the scratch backend and request `GET /api/students/999` using curl or Postman. Expect **404** and the detail `Student 999 was not found`. Add a different ID with an existing roll number and check for **409**. Keep the validation cases from the CRUD lesson to demonstrate **400**.

### Where we use it

The finished backend has centralized handlers for validation, missing data, conflicts, and profile-specific errors. The frontend reads a problem’s `detail` for feedback. [GlobalExceptionHandler.java](https://github.com/iam-codist/demo/blob/main/src/main/java/com/example/demo/exception/GlobalExceptionHandler.java) · [Frontend response helper](../../src/api/http.js)

## Spring Security basics

**Authentication** verifies who the caller is. **Authorization** checks what that caller may do. A **role** groups permissions, such as a teacher’s directory access. Passwords are stored as hashes. In a browser form-login flow, Spring keeps the session on the server, and the browser sends a session cookie. A **CSRF token** lets Spring verify that a protected change originates from a client that obtained the token for that session. [Spring Security form login](https://docs.spring.io/spring-security/reference/servlet/authentication/passwords/form.html) · [Spring Security CSRF](https://docs.spring.io/spring-security/reference/servlet/exploits/csrf.html)

### Add a teacher login to the scratch app

Before adding security, restore the sample row from the CRUD lesson if you deleted it. Stop the server and add this inside `<dependencies>` in `pom.xml`.

~~~xml
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-security</artifactId>
</dependency>
~~~

Add `LAB_TEACHER_PASSWORD=` to the scratch `.env` and put a password of your choice after the equals sign. The app will read it from the same local file as the database setting. Create `SecurityConfig.java` in `src/main/java/com/example/studentlab/`.

~~~java
package com.example.studentlab;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.provisioning.InMemoryUserDetailsManager;
import org.springframework.security.web.SecurityFilterChain;

@Configuration
public class SecurityConfig {
    @Bean
    SecurityFilterChain web(HttpSecurity http) throws Exception {
        return http
                .authorizeHttpRequests(rules -> rules
                        .requestMatchers("/hello").permitAll()
                        .requestMatchers(HttpMethod.GET, "/api/students", "/api/students/**")
                        .hasAnyRole("TEACHER", "ADMIN")
                        .anyRequest().hasRole("ADMIN"))
                .formLogin(Customizer.withDefaults())
                .httpBasic(Customizer.withDefaults())
                .build();
    }

    @Bean
    PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    UserDetailsService accounts(@Value("${LAB_TEACHER_PASSWORD}") String password, PasswordEncoder encoder) {
        var teacher = User.withUsername("lab_teacher")
                .password(encoder.encode(password))
                .roles("TEACHER")
                .build();
        return new InMemoryUserDetailsManager(teacher);
    }
}
~~~

The scratch teacher account is created in memory on startup. Read the directory using a JSON request and then Basic Auth. The second command prompts for the password. On Windows, use `curl.exe`.

~~~sh
curl -i -H "Accept: application/json" http://localhost:8080/api/students
curl -i -H "Accept: application/json" --user lab_teacher http://localhost:8080/api/students
~~~

Expect **401**, then **200**. To see the browser flow, open [the scratch login page](http://localhost:8080/login), sign in, then visit `http://localhost:8080/api/students`. If the default redirect opens a homepage that the scratch project doesn’t allow, navigate directly to the directory URL after signing in. We’ll also use this login through Vite in the React lesson.

### Where we use it

The complete portal stores users and roles in PostgreSQL, looks up account status on session requests, and checks permissions in the backend. Protected writes in the portal read `GET /api/auth/csrf` and send its token with the same browser session. Use the capstone for a real protected write and profile approval. [Portal SecurityConfig](https://github.com/iam-codist/demo/blob/main/src/main/java/com/example/demo/config/SecurityConfig.java) · [Backend security lab](https://github.com/iam-codist/demo/blob/main/docs/security-lab.md) · [Frontend CSRF request](../../src/api/linkRequestApi.js)

**Checkpoint:** Explain why a signed-out read returns `401`, why an authenticated caller can receive `403`, and how the API reports a missing record with `404`. Keep CSRF active when you build the browser client.
