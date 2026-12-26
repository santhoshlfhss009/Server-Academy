// Full lessons, batch 3: Java for DevOps, Spring Boot in production
const R = String.raw;
export const NEW3 = [
{
id: 'java-devops', title: 'Java for DevOps: JDK, Maven, JVM memory and running a JAR', track: 'Java and Spring', days: [], time: '120 min', vtracks: ['java'],
sections: {
intro: R`
## What you will learn
You do not need to be a full-time developer to run Java well. You need to know which Java is installed, how a project is built with Maven, how the JVM uses memory, and how to find out why a Java process is slow or killed.
`,
concept: R`
## JDK, JRE, JVM
- **JVM** runs bytecode. **JRE** = JVM plus libraries. **JDK** = JRE plus compiler and tools ({{javac}}, {{jar}}, {{jcmd}}, {{jstack}}). On servers use a JRE or a JDK build such as Eclipse Temurin or Red Hat OpenJDK. Use an LTS version (17, 21 or 25).
- Source ({{.java}}) is compiled to bytecode ({{.class}}), packed into a **JAR** (library or Spring Boot "fat jar") or a **WAR** (for Tomcat).

## Maven in one minute
{{pom.xml}} lists dependencies and plugins. Lifecycle: {{validate}}, {{compile}}, {{test}}, {{package}}, {{verify}}, {{install}}, {{deploy}}. Running a later phase runs all earlier ones. Dependencies download to {{~/.m2/repository}}.

## JVM memory
- **Heap**: objects. Set with {{-Xms}} (start) and {{-Xmx}} (maximum). Garbage collection (GC) frees unused objects.
- **Metaspace**: class metadata. **Thread stacks**: one per thread ({{-Xss}}). **Direct memory** and native memory add up too.
- Total process memory is MORE than {{-Xmx}}. In a container with a memory limit, the process can be **OOM-killed** by Linux even though the heap looks fine.
- Modern JVMs read container limits. Prefer {{-XX:MaxRAMPercentage=70}} over a fixed {{-Xmx}} in containers.
- {{OutOfMemoryError}} (a Java exception inside the JVM) is different from the Linux **OOM killer** (the kernel kills the process, exit code 137).
`,
why: R`
Typical tickets: "app is slow", "app restarts every night", "container exits with 137", "Tomcat uses all memory". All need these basics.
`,
commands: R`
## Install and check (practice VM)
~~~ bash
sudo dnf install -y java-17-openjdk-devel maven    # RHEL 9 packages
java -version                      # runtime version
javac -version                     # compiler (JDK only)
alternatives --config java         # choose the default java when several are installed
echo $JAVA_HOME; readlink -f $(which java)
mvn -v                             # Maven and which Java it uses
~~~

## Build with Maven
~~~ bash
mvn clean package                  # clean: delete target/; package: compile, test, build jar
mvn clean package -DskipTests      # -DskipTests: skip tests (do not do this in CI by default)
mvn -q test                        # -q: quiet
mvn dependency:tree                # which library brings which (find conflicts)
mvn -o package                     # -o: offline, uses ~/.m2 only
ls -lh target/*.jar
~~~

## Run and tune
~~~ bash
java -jar target/app.jar --server.port=8081            # args after the jar go to the app
java -Xms512m -Xmx1g -jar app.jar                      # fixed heap range
java -XX:MaxRAMPercentage=70 -jar app.jar              # heap as a percent of container or host RAM
java -XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/var/log/app/ -jar app.jar   # save a heap dump on OOM
java -Xlog:gc*:file=/var/log/app/gc.log:time,uptime -jar app.jar   # GC log (Java 9+)
~~~

## Inspect a running Java process
~~~ bash
jps -l                             # list Java processes and main classes
PID=$(pgrep -f app.jar)
jcmd $PID VM.flags                 # flags the JVM actually uses
jcmd $PID GC.heap_info             # heap usage summary
jcmd $PID Thread.print > /tmp/threads.txt    # thread dump (same idea as jstack)
jstat -gcutil $PID 1000 5          # GC stats every 1000 ms, 5 times
top -H -p $PID                     # -H: show threads; find the busy thread id
printf '%x\n' THREAD_ID            # convert the busy thread id to hex, find it in the thread dump (nid=0x...)
journalctl -k | grep -i "killed process"   # did the Linux OOM killer act?
~~~

## systemd service for a jar
~~~ ini
# /etc/systemd/system/app.service
[Unit]
Description=My Java app
After=network.target

[Service]
User=appuser
EnvironmentFile=/etc/app/app.env
ExecStart=/usr/bin/java -XX:MaxRAMPercentage=70 -jar /opt/app/app.jar
SuccessExitStatus=143
Restart=on-failure
RestartSec=5
LimitNOFILE=65535

[Install]
WantedBy=multi-user.target
~~~
~~~ bash
sudo systemctl daemon-reload && sudo systemctl enable --now app
journalctl -u app -f
~~~

## Dockerfile for the same jar
~~~ dockerfile
FROM eclipse-temurin:17-jre
RUN useradd -r -u 1001 app
WORKDIR /app
COPY target/app.jar app.jar
USER app
ENV JAVA_TOOL_OPTIONS="-XX:MaxRAMPercentage=70"
ENTRYPOINT ["java","-jar","app.jar"]
~~~
Run it with a memory limit: {{docker run -m 1g ...}}. The heap will be about 700 MB, leaving room for metaspace, threads and native memory.
`,
labs: R`
## Lab (practice VM)
1. Install JDK 17 and Maven. Create a tiny Spring Boot project from start.spring.io (Web dependency), build it with {{mvn clean package}}.
2. Run the jar, call it with {{curl}}.
3. Start it with {{-Xmx64m}} and a code path that allocates lots of memory (or a small test endpoint) to cause an {{OutOfMemoryError}}. Use {{-XX:+HeapDumpOnOutOfMemoryError}} and confirm the dump file appears.
4. While it runs, take a thread dump with {{jcmd}} and find the main thread.
5. Create the systemd unit, stop the app with {{kill -9}}, and watch systemd restart it.
6. Run it in Docker with {{-m 300m}} and observe {{docker stats}}.
`,
mistakes: R`
- **Several Java versions installed**: {{java -version}} differs from what the service uses. Set the full path in the unit file.
- **-Xmx equal to container memory**: the kernel kills the process (exit 137) because other JVM memory is outside the heap.
- **Running as root**.
- **No GC or heap-dump options in production**, so after a crash there is nothing to examine.
- **Skipping tests in CI** with -DskipTests.
- **Exit code 143 treated as failure**: 143 is a normal SIGTERM shutdown; set SuccessExitStatus=143.
`,
assignment: R`
1. Write a runbook "Java app restarts every night": the 8 commands you run, in order, and what each result means.
2. Containerise a jar with a non-root user and a memory limit, and explain every flag.
`,
},
checks: ['Build a jar with mvn clean package', 'Run it as a systemd service that restarts on failure', 'Take a thread dump and heap info with jcmd', 'Explain exit code 137 vs OutOfMemoryError', 'Run it in Docker with a memory limit and MaxRAMPercentage'],
interview: [
 ['JDK vs JRE vs JVM?', 'The JVM runs bytecode. The JRE adds the standard libraries. The JDK adds the compiler and developer tools.'],
 ['What does mvn clean package do?', 'It deletes the target folder, then runs compile, test and package so you end up with a jar or war.'],
 ['The container is killed with exit code 137 but heap usage looked fine. Why?', 'The process total memory (heap plus metaspace, thread stacks and native memory) went over the container limit, so the kernel OOM killer stopped it. Lower the heap percentage or raise the limit.'],
 ['How do you find which thread uses CPU?', 'top -H -p PID to find the busy thread id, convert it to hex, and find the matching nid in a jcmd Thread.print thread dump.'],
 ['What is garbage collection and why watch it?', 'The JVM frees unreachable objects. Long or frequent pauses make the app slow, so you read GC logs and jstat output.'],
],
quiz: [
 { q: 'Which flag makes the heap a percentage of the container memory?', o: ['-Xss', '-XX:MaxRAMPercentage', '-verbose', '-jar'], a: 1, w: 'MaxRAMPercentage sizes the heap relative to available memory.' },
 { q: 'Exit code 137 usually means:', o: ['Normal stop', 'Killed by SIGKILL, often the OOM killer', 'Syntax error', 'Port in use'], a: 1, w: '137 = 128 + 9 (SIGKILL).' },
 { q: 'Which tool prints a thread dump?', o: ['jcmd PID Thread.print', 'mvn test', 'javac', 'alternatives'], a: 0, w: 'jcmd (or jstack) prints thread stacks.' },
],
},
{
id: 'spring-prod', title: 'Spring Boot in production: actuator, config, logging, metrics and deploy', track: 'Java and Spring', days: [], time: '120 min', vtracks: ['spring', 'monitoring'],
sections: {
intro: R`
## What you will learn
What to turn on and check so a Spring Boot service can be run, monitored and deployed by a DevOps engineer. This is the bridge between your Java work and your DevOps work.
`,
concept: R`
## Four things every production service needs
1. **Health endpoints** so load balancers, Docker and Kubernetes know if it is alive and ready.
2. **Metrics** so Prometheus and Grafana can chart traffic, errors and latency.
3. **Logs** on stdout in a parseable format, with a request id.
4. **Config outside the jar**: environment variables or mounted files, never secrets in Git.

## Spring Boot Actuator
Add {{spring-boot-starter-actuator}} and {{micrometer-registry-prometheus}}. Endpoints: {{/actuator/health}} (with liveness and readiness groups), {{/actuator/metrics}}, {{/actuator/prometheus}}, {{/actuator/info}}.
!! Do not expose all actuator endpoints to the internet. {{env}}, {{heapdump}} and {{threaddump}} reveal secrets and internals. Expose only health (and prometheus on an internal network).

## Configuration order
Command-line args, then environment variables, then {{application-{profile}.properties}}, then {{application.properties}}. Environment variable {{SPRING_DATASOURCE_URL}} maps to {{spring.datasource.url}}. Use **profiles** ({{dev}}, {{prod}}) selected with {{SPRING_PROFILES_ACTIVE}}.
`,
why: R`
Without readiness checks, a deploy sends traffic to an app that is still starting. Without metrics you find out about slowness from customers. Without external config you rebuild the image for each environment.
`,
commands: R`
## pom.xml additions
~~~ xml
<dependency>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-actuator</artifactId>
</dependency>
<dependency>
  <groupId>io.micrometer</groupId>
  <artifactId>micrometer-registry-prometheus</artifactId>
</dependency>
~~~

## application.properties (production-safe defaults)
~~~ properties
server.port=8080
server.shutdown=graceful
spring.lifecycle.timeout-per-shutdown-phase=30s
management.endpoints.web.exposure.include=health,prometheus,info
management.endpoint.health.probes.enabled=true
management.endpoint.health.show-details=never
spring.datasource.hikari.maximum-pool-size=10
logging.level.root=INFO
~~~
The database URL, user and password come from the environment:
~~~ bash
export SPRING_DATASOURCE_URL=jdbc:mysql://10.20.3.5:3306/appdb
export SPRING_DATASOURCE_USERNAME=appuser
export SPRING_DATASOURCE_PASSWORD="$(cat /etc/app/db.pass)"   # file readable only by the service user
export SPRING_PROFILES_ACTIVE=prod
~~~

## Check it
~~~ bash
curl -s localhost:8080/actuator/health                 # {"status":"UP"}
curl -s localhost:8080/actuator/health/readiness
curl -s localhost:8080/actuator/prometheus | head -20  # metrics text for Prometheus
curl -s localhost:8080/actuator/prometheus | grep http_server_requests_seconds_count
~~~

## Prometheus scrape config
~~~ yaml
scrape_configs:
  - job_name: springapp
    metrics_path: /actuator/prometheus
    static_configs:
      - targets: ['app:8080']
~~~
Useful PromQL queries:
~~~ text
rate(http_server_requests_seconds_count[5m])                                  # request rate
sum(rate(http_server_requests_seconds_count{status=~"5.."}[5m]))              # 5xx error rate
jvm_memory_used_bytes{area="heap"}                                            # JVM heap in use
~~~

## Docker health check and Kubernetes probes
~~~ yaml
# docker-compose
healthcheck:
  test: ["CMD", "curl", "-f", "http://localhost:8080/actuator/health/readiness"]
  interval: 15s
  timeout: 3s
  retries: 5
  start_period: 40s
~~~
~~~ yaml
# kubernetes container
livenessProbe:  { httpGet: { path: /actuator/health/liveness,  port: 8080 }, initialDelaySeconds: 30 }
readinessProbe: { httpGet: { path: /actuator/health/readiness, port: 8080 }, initialDelaySeconds: 10 }
~~~

## Logging
Log to stdout and let Docker or journald collect it. Add a request id in the log pattern. Do not log passwords, tokens or full card or personal data.
~~~ bash
docker logs -f --tail 200 app | grep -i error
journalctl -u app --since "10 min ago" -p err
~~~

## Deploy flow (ties to your CI/CD lesson)
1. GitHub Actions: {{mvn -B verify}} then build and push the image tagged with the commit SHA.
2. Server: {{docker compose pull && docker compose up -d}}.
3. Wait for readiness, run a smoke test with curl.
4. Roll back by deploying the previous SHA tag.
`,
labs: R`
## Lab
1. Add actuator and Prometheus dependencies to a small Spring Boot app. Check the three curl commands.
2. Run Prometheus and Grafana with Docker Compose, add the scrape job, and build a panel for request rate and a panel for heap.
3. Generate traffic with {{ab}} or a curl loop, including an endpoint that returns 500, and see the error rate rise.
4. Set the database password only as an environment variable. Confirm it is not in the jar ({{unzip -p app.jar BOOT-INF/classes/application.properties}}).
5. Test graceful shutdown: start a slow request, send SIGTERM, and confirm the request completes.
6. Make an alert rule for error rate above 5 percent and see it fire.
`,
mistakes: R`
- **Exposing all actuator endpoints publicly** (heapdump and env leak secrets).
- **Secrets in application.properties** committed to Git.
- **Liveness check that also checks the database**: a DB outage then restarts every app pod in a loop. Keep liveness simple, put dependencies in readiness.
- **DB pool too large** for the MySQL max_connections when many replicas run.
- **No graceful shutdown**: deploys drop in-flight requests.
- **Logging sensitive data**.
`,
assignment: R`
Write the deploy runbook for one Spring Boot service: build, image tag, deploy, health check, rollback, and the three alerts you would create.
`,
},
checks: ['Health and Prometheus endpoints respond', 'Grafana panels show request rate and errors', 'DB password comes from the environment only', 'Graceful shutdown tested', 'Rollback done by redeploying the previous tag'],
interview: [
 ['What is Spring Boot Actuator?', 'A set of production endpoints for health, metrics and info. With Micrometer it exposes Prometheus metrics.'],
 ['Liveness vs readiness probe?', 'Liveness says the process is alive or should be restarted. Readiness says it can take traffic now. Dependencies such as the database belong in readiness.'],
 ['How do you pass config without rebuilding?', 'Environment variables, mounted files or a config server, and profiles. Spring maps SPRING_DATASOURCE_URL to spring.datasource.url.'],
 ['What dangers do actuator endpoints bring?', 'env, heapdump and threaddump can leak secrets and internals, so expose only what you need on an internal network and secure it.'],
 ['How do you roll back a bad release?', 'Redeploy the previous immutable image tag (commit SHA) and check readiness; keep database migrations backward compatible.'],
],
quiz: [
 { q: 'Which endpoint do Prometheus scrapers use in Spring Boot?', o: ['/actuator/prometheus', '/metrics.php', '/status', '/health/db'], a: 0, w: 'With the Micrometer Prometheus registry, metrics are served at /actuator/prometheus.' },
 { q: 'Where should the DB password come from?', o: ['application.properties in Git', 'Environment variable or secret store', 'The README', 'A comment in code'], a: 1, w: 'Keep secrets outside code and images.' },
 { q: 'A DB outage should make the app:', o: ['Fail liveness and restart', 'Become not ready, stop receiving traffic', 'Delete data', 'Ignore it'], a: 1, w: 'Dependency failures belong in readiness.' },
],
},
];
