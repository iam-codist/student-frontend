# Set Up Your Full-Stack Development Environment

[Course roadmap](README.md) · Next: [Java and Maven fundamentals](java-and-maven-fundamentals.md)

You’ll use **Java 21** to compile Spring Boot, **Node.js 24** with npm to run React, **Git** to track revisions, and **PostgreSQL** to store data. Pick one editor. The terminal commands work with either IntelliJ IDEA or Antigravity.

## 1. Install the tools for your operating system

### Windows

1. Install the JDK 21 Windows MSI from Eclipse Temurin. Select the options to add Java to `PATH` and set `JAVA_HOME` if they are available. Use the **JDK** package so you get the `javac` compiler. [Temurin installation](https://adoptium.net/installation/)
2. Install Node.js **24.x** using the Windows installer. Install Git for Windows with command-line access. [Node.js downloads](https://nodejs.org/en/download) · [Git for Windows](https://git-scm.com/install/windows)
3. Install PostgreSQL with its command-line tools. Keep the default port `5432` if it is available, and save the PostgreSQL administrator password locally. Open **Services** to check that the PostgreSQL service is running. [PostgreSQL for Windows](https://www.postgresql.org/download/windows/)
4. Open a new PowerShell window. If `psql` is missing from `PATH`, find the PostgreSQL installation directory and add its `bin` folder to your user `Path`, then reopen the terminal. An example path for PostgreSQL 16 is `C:\Program Files\PostgreSQL\16\bin`.

Use `curl.exe` in the PowerShell examples. If PowerShell blocks `npm.ps1`, use `npm.cmd` for those commands.

### macOS

Install the JDK 21 macOS package for your Mac’s architecture. With Homebrew already installed, run the following to install the remaining tools. [Temurin installation](https://adoptium.net/installation/) · [Homebrew Node 24](https://formulae.brew.sh/formula/node@24) · [Homebrew PostgreSQL 16](https://formulae.brew.sh/formula/postgresql@16)

~~~bash
brew install git node@24 postgresql@16
export JAVA_HOME="$(/usr/libexec/java_home -v 21)"
export PATH="$JAVA_HOME/bin:$(brew --prefix node@24)/bin:$(brew --prefix postgresql@16)/bin:$PATH"
brew services start postgresql@16
~~~

The `export` lines apply to this shell. To use these versions in new zsh sessions, put those two lines in `~/.zshrc` and open a fresh terminal. For an installer-based setup, select Node.js 24 and a supported macOS PostgreSQL installer. [Node.js downloads](https://nodejs.org/en/download) · [PostgreSQL for macOS](https://www.postgresql.org/download/macosx/)

### Linux

On **Ubuntu 24.04**, install the JDK and PostgreSQL packages with apt. Install Node.js **24.x** using the Linux instructions for your architecture. For other distributions, use the official PostgreSQL and Temurin instructions for that distribution. [Ubuntu PostgreSQL guide](https://documentation.ubuntu.com/server/how-to/databases/install-postgresql/) · [Node.js downloads](https://nodejs.org/en/download) · [Temurin installation](https://adoptium.net/installation/)

~~~bash
sudo apt update
sudo apt install git curl openjdk-21-jdk postgresql postgresql-client
sudo systemctl enable --now postgresql
~~~

If several JDKs are installed, check both `java` and `javac`. Set `JAVA_HOME` to the selected JDK folder if Maven or your IDE picks a different installation.

## 2. Verify the terminal

Run these in a new terminal, including your IDE’s terminal once it is open.

~~~text
java -version
javac -version
node -v
npm -v
git --version
psql --version
pg_isready -h localhost -p 5432
~~~

Expect Java and `javac` **21**, Node **24.x**, versions for npm/Git/psql, and PostgreSQL reporting **accepting connections**. The PostgreSQL client version and its running server version can differ. The Spring Boot project includes a **Maven Wrapper**, so you can use `mvnw` or `mvnw.cmd` to run its build.

## 3. Set up one IDE

### IntelliJ IDEA

1. Install IntelliJ IDEA for your OS. Open the Spring Boot folder with **File → Open** and select the folder containing `pom.xml`. Load the Maven project if prompted.
2. In **File → Project Structure**, set the project SDK to **JDK 21**. Open **Settings → Build, Execution, Deployment → Build Tools → Maven** and use the wrapper where available. Verify Java 21 for the Maven runner or use the wrapper from the terminal.
3. Open the generated application class under `src/main/java` and find `main`. Start it from the terminal in the project root with `./mvnw spring-boot:run` on macOS/Linux or `.\mvnw.cmd spring-boot:run` on Windows.
4. Open the React folder containing `package.json` in a separate window or terminal. Start it with `npm run dev` when you reach the React lesson. [IntelliJ IDEA Spring Boot guide](https://www.jetbrains.com/help/idea/spring-boot.html)

### Google Antigravity

1. Install the standalone Antigravity IDE for your OS and CPU architecture. Open its editor and choose **File → Open Folder** for the Spring Boot folder or the React folder.
2. Open the integrated terminal. Recheck `java -version` and `node -v` there. If it still sees an older version after installation, restart the editor and check its terminal again.
3. Use the same Maven Wrapper and npm commands as in IntelliJ. Install Java language support if your editor offers it and you want Java completion. You can work from the file tree and terminal in either case.
4. Edit the files yourself for the exercises. Use the IDE’s diff view to review your edits before each checkpoint. [Google Antigravity downloads](https://antigravity.google/download)

## 4. Create a workspace and initialize Git

From the folder where you keep your projects, run these commands in PowerShell, Terminal, or your IDE terminal.

~~~sh
mkdir fullstack-lab
cd fullstack-lab
mkdir java-basics
cd java-basics
~~~

Later you’ll create `student-lab` and `student-ui-lab` beside `java-basics`. Use `pwd` (macOS/Linux) or `Get-Location` (PowerShell) to see where you are. Use `ls` to list files and `cd ..` to go up one level.

Open `java-basics` in your editor. Create `README.md`, type `# Java Basics`, and save it. In the terminal, check that you’re in `java-basics` and run these commands.

~~~sh
git init
git status --short
git add README.md
git diff --cached
git commit -m "docs: start Java basics lab"
~~~

If Git asks for your identity, run `git config user.name "Your Name"` and `git config user.email "your-email@example.test"` in your own repository, using the email you want attached to commits. Edit the heading, save, and run `git diff` to see the difference between the saved file and the last Git version.

When you get to the app labs, initialize Git inside each app folder. A Git clone already has its own Git history. Add actual local settings such as `.env` and `.env.local` to your app’s `.gitignore` before staging files. Track examples with placeholder values.

## 5. Know the two paths through the course

| Path | Folders | Ports |
| --- | --- | --- |
| Build the exercises from scratch | `student-lab` backend and `student-ui-lab` frontend | Backend `8080`, Vite usually `5173` |
| Run the finished classroom portal | Clone `demo` and `student-frontend` into a separate folder | Backend `8081`, Vite prints the frontend port |

Keep the two apps in separate terminals and use the frontend URL that Vite prints. Stop a development server with **Ctrl+C**. Use the [Student Portal capstone](student-portal-capstone.md) when you are ready to clone and run the complete repositories.

**Checkpoint:** From your chosen IDE terminal you can compile Java 21, run Node 24, see PostgreSQL listening, and review a saved file change with `git diff`.
