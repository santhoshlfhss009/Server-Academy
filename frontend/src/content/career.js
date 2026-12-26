// Career, Java, AWS and Tools pages. Written as markdown for the md() renderer.
const R = String.raw;

export const PAGES = {
career: {
  title: 'MNC DevOps career plan: skills, gaps and a 12-month order',
  vtracks: [],
  md: R`
## What MNC job posts ask for right now
From DevOps job posts in India (late 2026) and skill guides, the same list keeps appearing:
- **Linux and Windows server administration**, and hands-on **AWS and Azure** (compute, networking, IAM).
- **Docker and Kubernetes**, **CI/CD**, **Terraform** (infrastructure as code), and **Python, Bash or Go** scripting.
- **Monitoring and observability**: Splunk, Grafana, Prometheus or Datadog.
- **Incident management and root-cause analysis (RCA)**, logging, rollback strategy and deployment governance.
- **Security basics**: cloud IAM, secrets management, networking, DevSecOps.
- **Certifications are listed as preferred**: AWS Solutions Architect Associate or Professional, AWS DevOps Engineer Professional, Azure Administrator, Google Cloud DevOps.
- **Soft skills**: stakeholder communication, ownership, working in Agile teams.

!! Job posts change every month. Before you apply, read 10 current posts for the role you want and count which tools repeat. That list is your real syllabus.

## What the tools survey says
A November 2026 analysis of 6,645 DevOps job posts found CI/CD in 68.7 percent of them, with Jenkins in 24.5 percent, GitLab in 24.1 percent and GitHub Actions in 18.2 percent. So learn the CI/CD ideas once, then be able to read Jenkins, GitLab CI and GitHub Actions. Most teams standardise on one or two tools per category, so you do not need every tool.

## Your gap check (based on what you told me)
- **Already strong or in progress**: Linux/RHEL, SSH and hardening, firewalld, SELinux, Nginx, Docker, MySQL, IBM Cloud VPC, Java.
- **Add next for MNC roles**: Git workflow, a CI/CD tool, monitoring (Prometheus and Grafana), Kubernetes, Terraform, Ansible, Python scripting, and a second cloud (AWS).
- **Prove it**: a GitHub portfolio with 5 or 6 projects, an incident write-up, and one or two certifications.

## Roles and rough pay (India, per year)
These are broad guides from one skills site; they vary a lot by company and city.
- 0 to 2 years: Associate DevOps Engineer, about 6 to 12 LPA.
- 2 to 5 years: DevOps Engineer, about 12 to 24 LPA.
- 5 to 8 years: Senior DevOps or SRE, about 24 to 42 LPA.
- 8 to 12 years: Staff or Platform Lead, about 40 to 65 LPA.
Job titles overlap: DevOps, SRE, Platform Engineer, Cloud Engineer, Build and Release Engineer.

## A 12-month order (a suggestion, adjust to your job and exam dates)
1. **Months 1 to 4**: this academy, days 1 to 120. Linux, security, networking, Nginx/SSL, Docker, MySQL, IBM VPC. Build the VPC migration as a real project.
2. **Months 5 and 6**: Java and Spring Boot to a production level (see Java track), Git workflow, GitHub Actions and Jenkins, Maven.
3. **Months 7 and 8**: Kubernetes, Helm, Terraform, Ansible, Prometheus and Grafana.
4. **Months 9 to 11**: AWS (see AWS track): Cloud Practitioner if you want a warm-up, then Solutions Architect Associate, then Developer or CloudOps Associate.
5. **Month 12**: portfolio clean-up, resume, mock interviews, then AWS DevOps Engineer Professional or CKA when you have real experience to back it.

## Portfolio projects that impress interviewers
1. **3-tier app on a VPC built with Terraform** (Web, App, DB, bastion, security groups), with a diagram and README.
2. **Spring Boot service with CI/CD**: GitHub Actions builds, tests, scans, pushes an image and deploys it.
3. **Monitoring stack**: Prometheus, Grafana and alerts for the app and the server, with a screenshot of an alert firing.
4. **Kubernetes deployment** with Helm and a GitOps tool such as Argo CD.
5. **Backup and disaster-recovery drill**: MySQL backup to object storage, restore test, timing recorded.
6. **Incident write-up**: a staged failure (disk full, expired certificate or compromised key) with timeline, cause and fixes.
Keep the repos public only if they hold no real company data, passwords, IPs or keys.

## Interview preparation
- **Explain your own project end to end**: why each choice, what failed, how you fixed it. Interviewers dig into what you claim.
- **Scenario questions**: site is down, disk is full, certificate expired, server hacked, deployment failed. Use the lessons Mistakes and Interview tabs.
- **Basics tested often**: Linux commands, networking (DNS, TCP, HTTP, subnets), Git, Docker, Kubernetes objects, CI/CD stages, Terraform state, monitoring versus logging.
- **For Java roles**: collections, concurrency, JVM memory, Spring Boot, SQL, and a few data-structure problems.
- **Behavioural**: use the STAR format (situation, task, action, result), and have two stories about failures you fixed.

## AI in the job
Surveys describe AI as an amplifier: it helps people with strong fundamentals and does not replace them. Use AI to draft scripts and read logs, but you must be able to review the output and explain it.

## Sources
Job posts on Cutshort and GlobalLogic careers pages, the Scaler DevOps careers guide, Talent500 guides on DevOps skills and tools (all read in December 2026).
`,
},

java: {
  title: 'Java track: from core Java to Spring Boot and production',
  vtracks: ['java', 'spring'],
  md: R`
## Why Java plus DevOps is a strong mix
Banks, insurance and large enterprises run large Java and Spring Boot estates. A DevOps engineer who can read Java, build it with Maven, tune the JVM, and containerise and monitor a Spring Boot service is rare and valuable. Modern enterprise systems use Java 17, 21 or 25 (LTS versions), Spring Boot 3 and Hibernate 6. Start on a current LTS and learn what changed since the older version your own project may use.

## Phase 1: Core Java (4 to 6 weeks)
- Syntax, types, control flow, methods, arrays, strings and {{StringBuilder}}.
- **OOP**: classes, interfaces, inheritance, polymorphism, encapsulation, abstract classes, records, enums.
- **Collections**: List, Set, Map, Queue; {{ArrayList}}, {{HashMap}}, {{TreeMap}}; equals and hashCode; generics.
- **Exceptions**: checked versus unchecked, try-with-resources, custom exceptions.
- **Java 8+ features**: lambdas, streams, Optional, functional interfaces, text blocks, records, switch expressions.
- **Concurrency**: threads, {{ExecutorService}}, {{CompletableFuture}}, synchronization, virtual threads (Java 21+).
- **I/O and time**: files, NIO, {{java.time}}.
- **JVM basics**: heap, stack, garbage collection, class loading, memory flags ({{-Xms}}, {{-Xmx}}). A DevOps engineer must read GC logs and heap dumps.

## Phase 2: Tools around Java (1 to 2 weeks)
Git, **Maven** (pom.xml, lifecycle: compile, test, package, dependency management) and Gradle basics, IntelliJ, **JUnit 5** and **Mockito**, logging with SLF4J and Logback.

## Phase 3: SQL and persistence (3 weeks)
MySQL or PostgreSQL, joins, indexes, transactions and isolation, JDBC, **JPA and Hibernate** (entity mapping, lazy versus eager loading, the N+1 problem, pagination), connection pools (HikariCP), schema migration with Flyway or Liquibase.

## Phase 4: Spring and Spring Boot (6 weeks)
Learn Spring Core before Spring Boot so you understand what Boot does for you.
- Dependency injection, beans, configuration, profiles.
- **REST APIs**: controllers, validation, DTO pattern, global exception handling, pagination, OpenAPI or Swagger.
- **Spring Data JPA**, transactions, caching.
- **Spring Security**: authentication, JWT, OAuth2 and OpenID Connect basics.
- Testing: {{@SpringBootTest}}, slice tests, **Testcontainers** for real databases.

## Phase 5: Production Spring Boot (3 weeks) [the DevOps bridge]
- **Actuator**: health, readiness and liveness endpoints, metrics, and Micrometer with Prometheus.
- Externalised config and secrets (environment variables, config server, Vault), 12-factor ideas.
- Structured logging, correlation IDs, graceful shutdown.
- **Docker image** for the app (small base, non-root user, JVM container memory settings), health check, Kubernetes probes.
- Performance basics: thread pools, DB pool size, slow queries, heap sizing.
See the lessons "Java for DevOps" and "Spring Boot in production" in the Full lessons list.

## Phase 6: Microservices and messaging (4 weeks)
REST between services, API gateway, service discovery, resilience (timeouts, retries, circuit breaker with Resilience4j), **Kafka or RabbitMQ**, **Redis** caching, distributed tracing with OpenTelemetry.

## Phase 7: Interview base
- **Data structures and algorithms**: arrays, strings, hash maps, two pointers, recursion, trees, sorting, big-O. Practise a few problems each week.
- **System design basics**: load balancing, caching, databases and replication, queues, rate limiting.
- **Java questions**: HashMap internals, equals/hashCode, String immutability, garbage collection, thread safety, Spring bean lifecycle, transaction propagation.

## Projects (build these, then containerise and deploy them with your DevOps skills)
1. **Task or order API**: Spring Boot, MySQL, JWT login, Swagger docs, tests.
2. **Same API in Docker Compose** with Nginx in front and Redis cache.
3. **Add Prometheus and Grafana** dashboards for request rate, errors and latency.
4. **CI/CD**: GitHub Actions runs tests, builds the image, pushes it and deploys.
5. Later, deploy to Kubernetes and then to AWS.

## Honest weekly time plan
If you can give 10 to 12 hours a week next to your job, phases 1 to 5 take roughly 5 to 6 months. Reading is not enough: write code every day, even 30 minutes.
`,
},

aws: {
  title: 'AWS track: start after the IBM Cloud and DevOps base',
  vtracks: ['aws'],
  md: R`
## When to start
Start AWS after you finish the 120-day plan, Docker, and basic Terraform. Your IBM VPC knowledge transfers directly, so AWS will feel familiar.

## IBM Cloud to AWS: the same ideas, different names
- VPC to **VPC**; subnets to **subnets**; zones to **Availability Zones**.
- VSI to **EC2**; profile to **instance type**; boot and data volumes to **EBS**.
- Security group to **Security Group**; network ACL to **Network ACL**.
- Floating IP to **Elastic IP**; public gateway to **NAT gateway** (it costs money while it runs).
- Cloud Object Storage to **S3**; IAM to **IAM** (users, roles, policies, and prefer roles over long-lived keys).
- DNS Services to **Route 53**; certificates to **ACM**; load balancer to **ALB or NLB**.
- Monitoring to **CloudWatch**; audit log to **CloudTrail**; managed MySQL to **RDS or Aurora**.
- Terraform works on both; CloudFormation and CDK are AWS-only equivalents.

## Learning order
1. **Account safety first**: root account MFA, an admin IAM user or Identity Center, a budget alarm, no access keys on root.
2. **Core services**: IAM, EC2, VPC, S3, EBS, RDS, ELB, Route 53, ACM.
3. **Operations**: CloudWatch (metrics, logs, alarms), CloudTrail, Systems Manager (Session Manager instead of open SSH), Auto Scaling.
4. **Containers**: ECR, ECS with Fargate, then EKS.
5. **Serverless**: Lambda, API Gateway, SQS, SNS, EventBridge, DynamoDB.
6. **Delivery**: CodeBuild, CodePipeline, or GitHub Actions with OIDC to AWS (no stored keys), CloudFormation or CDK, Terraform.
7. **Security**: KMS, Secrets Manager, GuardDuty, Security Hub, WAF.

## Certification path
- **Cloud Practitioner (CLF-C02)**: optional warm-up, foundational.
- **Solutions Architect Associate (SAA-C03)**: still the most widely recognised technical certificate and the usual first target for cloud and DevOps roles.
- **Developer Associate (DVA-C02) or CloudOps Engineer Associate**: pick by role. For a Java developer who deploys, Developer Associate fits; for operations, CloudOps. AWS is replacing some exam versions (for example Developer DVA-C03), so check the exam guide on the AWS site before you book.
- **DevOps Engineer Professional (DOP-C02)**: the target for DevOps roles. Study guides rate it very hard and suggest 3 to 5 months of study, so take it after you have real hands-on work.
Exam fees are around USD 100 for foundational, 150 for associate and 300 for professional; confirm on the AWS certification page before you pay.

## AWS Free Tier in 2026 (important change)
Old articles and videos say "12 months free". That is no longer true for new accounts.
- New accounts (opened since 15 July 2025) get **$100 in credits at sign-up** and can earn **up to $100 more** by trying services, so up to $200 in total.
- You choose a **Free plan or a Paid plan**. The Free plan ends after **6 months or when the credits run out**, whichever is first. Then you must upgrade within 90 days or the account and its resources are deleted.
- Credits are a balance, not a spending cap on the Paid plan. A forgotten NAT gateway, load balancer or large instance can still use your credits quickly.
- You are not eligible if you already had an AWS account.
Safe habits: set a budget and billing alerts on day one, use the smallest instance types, stop or delete everything after each lab, and never leave a NAT gateway or RDS running overnight.

## Labs to build on AWS (same as your IBM labs)
1. Create a VPC with public and private subnets across two AZs.
2. Launch an EC2 web server with Nginx, reach it through an ALB with an ACM certificate.
3. RDS MySQL in a private subnet, with backups and a restore test.
4. S3 bucket with a bucket policy and lifecycle rule; ship MySQL backups to it.
5. CloudWatch alarm on CPU and disk, with an SNS email.
6. Rebuild the whole thing with Terraform and destroy it.
7. Deploy the Spring Boot container to ECS Fargate from GitHub Actions.
`,
},

tools: {
  title: 'DevOps tools map: what to learn first, and free ways to practise',
  vtracks: ['jenkins', 'ansible', 'monitoring'],
  md: R`
## How to read this list
Most teams use one or two tools per category. Learn the **idea** of each category, pick one tool to go deep, and be able to talk about the others. Priority: **1** learn now, **2** next, **3** later.

## Source control and CI/CD
- **Git, GitHub, GitLab, Bitbucket** (1): every pipeline starts here.
- **GitHub Actions** (1), **Jenkins** (1, very common in enterprises), **GitLab CI** (2).
- **Argo CD or Flux** (2): GitOps deployment to Kubernetes.
- Pin third-party actions to a commit SHA. A 2026 supply-chain attack on a popular scanner showed why pipelines should not blindly trust moving tags.

## Build and artifacts
- **Maven, Gradle** (1 for Java), **npm** (2).
- **Docker, Podman, Buildah** (1).
- Registries: **GitHub Container Registry, Docker Hub, Amazon ECR, Nexus, JFrog Artifactory** (2).

## Infrastructure and configuration
- **Terraform or OpenTofu** (1), **Pulumi** (3).
- **Ansible** (1): configures servers (packages, users, files, services).
- **Packer** (3): builds machine images.
- Cloud CLIs: **aws cli, ibmcloud cli, az** (1).

## Containers and platforms
- **Kubernetes** (1), **Helm** (2), **kustomize** (3), **minikube, kind, k3s** for practice (1).
- Service mesh and ingress: **Nginx ingress, Traefik, Istio** (3).

## Monitoring, logging and alerting
- **Prometheus + Grafana** (1), **Alertmanager** (1).
- **Loki or the ELK/OpenSearch stack** for logs (2). Note: the Loki log shipper Promtail was deprecated and replaced by Grafana Alloy, so follow current docs.
- **Datadog, Splunk, New Relic** (3): commercial, often named in MNC job posts.
- **PagerDuty or Opsgenie, status pages** (3): on-call and incident communication.
- **OpenTelemetry** (2): traces, metrics and logs standard.

## Security (DevSecOps)
- **Trivy** (image and code scanning), **SonarQube** (code quality), **Snyk**, **OWASP ZAP** (2).
- **HashiCorp Vault, AWS Secrets Manager, SOPS** (2): secrets.
- **fail2ban, auditd, AIDE, SELinux, Lynis** on Linux (1), already in this academy.

## Web, network and Linux tools
- **Nginx, HAProxy, Traefik** (1 for Nginx).
- **curl, dig, ss, tcpdump, nmap, mtr, openssl** (1).
- **tmux, htop, iotop, strace, lsof, jq, yq, rsync, sar** (1).

## Testing and APIs
**Postman or Bruno, JMeter or k6** (load testing), **Playwright or Selenium** (UI), **JUnit and Testcontainers** (Java) (2).

## Free or cheap places to practise (limits change, check each provider page)
- **GitHub**: free repos, GitHub Pages for static sites, GitHub Actions free minutes for public repos.
- **Render**: free web service (sleeps when idle), good for small APIs. This academy uses it.
- **Neon**: free serverless Postgres. This academy uses it.
- **Cloudflare, Vercel, Netlify**: free tiers for static sites and front ends, plus CDN and DNS.
- **Oracle Cloud and Google Cloud**: have always-free or trial offers, which change, so read the current terms.
- **AWS Free Tier**: up to $200 of credits for new accounts (see AWS track). Not free forever.
- **Local labs (best and free)**: VirtualBox, VMware, Multipass or WSL with Rocky Linux or AlmaLinux (RHEL clones), plus Docker Desktop, minikube and kind.
- **Red Hat Developer subscription**: Red Hat offers a no-cost developer RHEL subscription for individual development use; check the Red Hat Developer site for the current terms.

## Hostinger and similar hosts
Hostinger, DigitalOcean, Hetzner, Vultr, Linode and similar companies sell paid web hosting or VPS (a virtual server) at low prices. They are useful when you need a real public IP and domain for a portfolio, a client site or an acting-driver style business site. They are not a free practice platform, so check each price page. For learning, use local VMs or the free tiers above, and rent a small VPS only when you need the internet to reach it.
- A **VPS** gives you root access and teaches real server skills.
- **Shared hosting** gives you a control panel only, so it teaches little about DevOps.
- You also need a **domain** from a registrar, and DNS records pointing to your server (you learned this in the Nginx, SSL and DNS lesson).

## Good practice
- Keep every practice server in code (Terraform and Ansible) so you can delete and rebuild it for free.
- Never put real company IPs, keys or database dumps in public repos.
- Set a budget alarm on every cloud account.
`,
},
};
