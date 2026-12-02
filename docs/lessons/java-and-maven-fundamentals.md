# Java and Maven Fundamentals

[Course roadmap](README.md) · Previous: [Development setup](development-setup.md) · Next: [Spring Boot and REST APIs](spring-boot-and-rest-apis.md)

## Java basics

A variable names a value. A method groups statements you can call. Its **parameters** are the inputs and its **return value** is the result. A Java **record** gives a group of related values names and types. A `List<Student>` holds several records.

In the `java-basics` folder from the setup exercise, create `StudentBasics.java` and type this program.

~~~java
import java.util.List;

public class StudentBasics {
    record Student(String name, String department, String rollNumber) {}

    static String describe(Student student) {
        return student.name() + " studies " + student.department()
                + " (" + student.rollNumber() + ")";
    }

    public static void main(String[] args) {
        List<Student> students = List.of(
                new Student("Arun", "CSE", "LAB101"),
                new Student("Meera", "ECE", "LAB102")
        );

        for (Student student : students) {
            System.out.println(describe(student));
        }
    }
}
~~~

From the folder containing the file, compile and run it.

~~~sh
javac StudentBasics.java
java StudentBasics
~~~

Expected output:

~~~text
Arun studies CSE (LAB101)
Meera studies ECE (LAB102)
~~~

Save a small edit and compile again. Java’s compiler checks that the arguments match the method’s declared types. Try passing an integer for the roll number and use the compiler’s file and line message to fix the error.

### Where we use it

The backend accepts records as request DTOs, uses Java methods for business rules, and returns lists from API endpoints. A **DTO** is a value that describes the fields an API sends or receives. [StudentRequest.java](https://github.com/iam-codist/demo/blob/main/src/main/java/com/example/demo/dto/request/StudentRequest.java) · [StudentResponse.java](https://github.com/iam-codist/demo/blob/main/src/main/java/com/example/demo/dto/response/StudentResponse.java)

## Maven basics

Maven reads `pom.xml` to find the project’s build settings and dependencies. A dependency is a library the project needs. The **Maven Wrapper** downloads and runs the Maven version configured by the project.

Once you generate the Spring Boot lab in the next lesson, open `pom.xml` and find the Java version and Spring Web dependency. From the folder with `pom.xml`, try these commands.

| Task | macOS or Linux | Windows PowerShell |
| --- | --- | --- |
| Check Maven and Java | `./mvnw -v` | `.\mvnw.cmd -v` |
| Compile | `./mvnw compile` | `.\mvnw.cmd compile` |
| Run tests | `./mvnw test` | `.\mvnw.cmd test` |
| Build the artifact | `./mvnw package` | `.\mvnw.cmd package` |
| Run the server | `./mvnw spring-boot:run` | `.\mvnw.cmd spring-boot:run` |

The `target` folder holds build output. After packaging a Spring Boot app, look there for its JAR. If macOS/Linux reports permission denied for the wrapper, run `chmod +x mvnw` in your generated project. [Maven Wrapper](https://maven.apache.org/wrapper/)

**Checkpoint:** Add a third student to the Java list and get three output lines. Then explain which responsibilities belong to `javac` and Maven.
