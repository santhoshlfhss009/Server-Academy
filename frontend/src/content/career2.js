// Interview, companies and salary, templates pages
const R = String.raw;

export const PAGES2 = {

companies: {
  title: 'Which companies to target, salary, and how to crack the interview',
  vtracks: ['interview'],
  md: R`
## Read this first: salary numbers are wide
Public salary sites are self-reported and differ a lot by company, city, skills and negotiation. Use the numbers below only to set expectations, and check AmbitionBox, Glassdoor, Levels.fyi and Naukri again before you negotiate. Your own experience, projects and interview performance move the number more than the job title.

## What the data says (India, 2026)
- AmbitionBox, read 1 Dec 2026: a typical DevOps engineer band of **8.8 to 9.7 lakh a year** at 2 to 6 years of experience (about 1.3 lakh self-reported salaries).
- Indeed India shows an average base of about **7.8 lakh** (updated through 2026).
- Same title at service companies is lower: **TCS about 6.1 to 6.7 lakh**, Tech Mahindra 6.1 to 6.7 lakh (AmbitionBox company bands).
- Accenture DevOps on Levels.fyi: from about **4.4 lakh** at entry level (ASE) up to about **16.9 lakh** at team lead, median about 11 lakh.
- A guide from Scaler puts it by experience: **0 to 2 years 6 to 12 LPA**, **2 to 5 years 12 to 24 LPA**, **5 to 8 years 24 to 42 LPA** (these skew to product companies and startups).
- Instahyre says mid-level (3 to 5 years) earns **18 to 35 LPA at product companies** and **35 to 60 LPA at GCCs or FAANG**.
- Service-company freshers are commonly quoted at **3.5 to 5.5 lakh**.

!! The gap is the lesson: the same skills pay about 2 to 3 times more at a product company or a GCC (global capability centre of a foreign company) than at a service company. Plan to move up in steps.

## Where to apply, in three tiers

### Tier 1: easiest to enter (service and consulting MNCs)
TCS, Infosys, Wipro, HCLTech, Tech Mahindra, Cognizant, Capgemini, Accenture, IBM Consulting, CGI, Virtusa, Persistent, LTIMindtree. Naukri listings in 2026 show Accenture, Persistent, Virtusa, CGI, Infosys and PwC with many AWS DevOps openings.
- Pros: many openings, structured onboarding, client exposure, easier to get your first role.
- Cons: lower pay, sometimes support-type work, project depends on luck.
- Tip: ask in the interview whether the role is build and automation or only support and monitoring. Choose build.

### Tier 2: better pay and learning (mid-size product and SaaS)
Chennai and Coimbatore SaaS companies such as Zoho, Freshworks, Kissflow, and other product firms; fintech and mutual-fund technology firms (your domain knowledge is an advantage here); Razorpay, PhonePe, Atlassian and similar platform teams in Bengaluru, Hyderabad and Pune. (The Chennai names are from general knowledge, so check who is hiring now.)
- Pros: real ownership of infrastructure, modern tools, faster growth.
- Cons: harder interviews, usually want 2 or more years of hands-on proof.

### Tier 3: top pay (big tech and GCCs)
Amazon and AWS, Microsoft, Google, Oracle, and the Indian GCCs of banks and global firms (Chennai, Bengaluru and Hyderabad have many). Listed ranges, e.g. Amazon about 22 to 55 LPA for SRE and platform roles (one 2026 salary guide, treat as a rough guide). Entry usually needs strong Linux, networking, coding and system design, and a good coding round.

## Your realistic path
1. **Now to about month 4**: build the 5 or 6 portfolio projects, get AWS SAA (you already have a course), write your resume around real work you did on servers, Docker, backups and deployments.
2. **Months 4 to 8**: apply to Tier 1 and Tier 2 together. Take any interview as practice; the first five interviews teach you what you are missing.
3. **After 1 to 2 years of DevOps work**: move to Tier 2 or Tier 3 for a 1.5 to 2.5 times jump.
Your current work with deployments, backups and servers is real DevOps experience. Describe it that way, with numbers, and do not call yourself a fresher if you are not.

## How to crack the selection process
Most MNC DevOps hiring has 3 to 5 rounds:
1. **Resume screen**: keywords matching the job post plus measurable results. Keep it to one or two pages.
2. **Online or phone screening**: Linux commands, Git, Docker, CI/CD basics, networking. Practise out loud.
3. **Technical round 1**: Linux troubleshooting scenarios, Docker, Nginx, CI/CD pipeline you built, one cloud.
4. **Technical round 2**: Kubernetes, Terraform, monitoring, security, design a deployment, incident scenarios. Often a screen-share lab.
5. **Manager or HR round**: STAR stories, ownership, notice period, salary.

### The 60 day prep routine
- **Daily 1 hour**: ten interview questions on one topic, answer out loud, then check.
- **Weekly**: one mock interview with a friend or a recording of yourself; one portfolio project improved and pushed to GitHub with a README and a diagram.
- **Before each interview**: read the job post, list the tools in it, prepare one project story for each of the top three.
- Practise **explaining your own project in 3 minutes**: problem, design, tools, a failure and the fix, result with a number.

### Questions that appear again and again
- "What happens when you type a URL in the browser?" (DNS, TCP, TLS, load balancer, app, database)
- "Disk is full / server is slow / site is down: what do you check?" (use the triage in the incident lesson)
- "Explain Docker image layers, volumes and networking."
- "Explain a CI/CD pipeline you built, and how you roll back."
- "Difference between Terraform and Ansible." (provisioning vs configuration)
- "How do you secure SSH and a public Linux server?"
- "What is a Kubernetes pod, deployment, service, ingress? How do you debug CrashLoopBackOff?"
- "Tell me about a production issue you solved."

## Negotiation basics
- Do not give your expected number first if you can avoid it; ask for the range of the role.
- Compare **fixed pay** and **variable**; ask about notice buy-out, joining bonus and appraisal cycle.
- Two or more offers is the best negotiation tool. Time your interviews close together.
- Check the company on AmbitionBox and Glassdoor for work-life reviews before accepting.

## Where to find openings
Naukri, LinkedIn Jobs, Indeed, Instahyre, Wellfound (startups), company career pages, and referrals. A referral often beats ten cold applications: message engineers on LinkedIn politely with a specific question, not "please give me a job".
`
},

interview: {
  title: 'STAR answers, incident stories and interview scripts',
  vtracks: ['star', 'interview'],
  md: R`
## What STAR means
**S**ituation: the context in one or two sentences. **T**ask: your responsibility. **A**ction: what *you* did, step by step (spend most time here). **R**esult: the outcome with a number, plus what you learned.
Target 90 seconds to 2 minutes. Use "I" for your actions and "we" for team context.

## Prepare six stories (reuse them for many questions)
1. A production incident you fixed.
2. A time you automated something manual.
3. A disagreement or a hard conversation.
4. A mistake you made and what you changed.
5. A deadline or a high-pressure deployment.
6. Something you learned quickly.

## Example 1: incident (replace the details with your real ones)
**Question**: Tell me about a time production failed.
**S**: Our mutual fund back-office application stopped loading one morning, and advisors could not open client reports.
**T**: I was responsible for the servers and had to restore service and find the cause.
**A**: I checked monitoring first and saw the disk on the app server at 100 percent. I confirmed with df and du that old application logs were the cause, moved them to backup storage, freed space and restarted the service. Then I told the support team the status every 15 minutes. After recovery I checked how the logs grew and added log rotation and a disk alert at 80 percent.
**R**: Service was back in 25 minutes. The same problem has not returned in six months, and I added the steps to a runbook.

## Example 2: automation
**S**: Deployments were done by hand and took about 40 minutes with occasional mistakes.
**T**: Make deployments repeatable and faster.
**A**: I wrote a script and a Docker-based deployment with a fixed image tag and a rollback step, and documented it.
**R**: Deploy time went from 40 to about 8 minutes, and the rollback is one command.

!! Use only things that really happened. Interviewers ask follow-up questions, and a made-up story falls apart. If you lack a story, build one in a lab (see the incident lesson game-day) and say it was a practice environment.

## How to answer technical incident questions
Use this order: **impact, what changed, check from outside in, mitigate, verify, communicate, prevent.** Say it aloud as a short list; interviewers score structure.

## Resume lines that work
Weak: "Responsible for server maintenance."
Strong: "Cut deployment time from 40 to 8 minutes by containerising the app with Docker and adding a one-command rollback."
Strong: "Hardened RHEL servers (SSH keys only, firewalld, SELinux enforcing, fail2ban) and automated daily MySQL backups to cloud object storage with restore tests."
Formula: **action verb + what + tool + measurable result**.

## Your introduction (60 seconds)
Present (what you do now), past (how you got here, one line), skills (the stack in the job post), and what you want next. End with a project you are proud of.

## Questions to ask them
- "What does the on-call rotation look like, and how are incidents reviewed?"
- "What does the deployment pipeline look like today?"
- "What would success look like in the first six months?"
`
},

templates: {
  title: 'Templates: runbook, RCA report, outage updates, status messages',
  vtracks: ['incident'],
  md: R`
## 1. Runbook template (one page per alert or task)
~~~
Title: Disk usage above 90 percent on app server
Owner: <team or person>        Last tested: <date>
Trigger: alert "disk_used_percent > 90" for 5 minutes
Impact: app may stop writing logs or crash; users see errors
Severity: SEV2 (SEV1 if app is down)

Check
1. df -hT   (which filesystem is full?)
2. du -xh /var --max-depth=2 | sort -h | tail
3. docker system df   (if containers are used)

Fix (safe order)
1. Compress or move logs older than 7 days to backup storage
2. journalctl --vacuum-time=7d
3. docker image prune   (only unused images; confirm first)
4. If still above 85 percent, extend the disk or LVM volume (see storage lesson)

Verify: df -h shows below 80 percent; app health URL returns 200
Rollback: not applicable (no config changed). Do not delete files you do not recognise.
Escalate to: <name, phone> if not fixed in 30 minutes
Prevent: log rotation, alert at 80 percent, monthly review
~~~
A runbook must be tested by someone who did not write it.

## 2. Blameless RCA report template
~~~
Title: Login outage on <date>
Severity: SEV1        Duration: 10:05 to 10:50 (45 min)
Author / reviewers: <names>      Status: final

Summary (3 lines): what happened, who was affected, how it ended.
Impact: users affected, failed requests, money or data impact (numbers).

Timeline (all times in one time zone)
10:02  Deploy v1.8.0 completed
10:05  Alert: 5xx rate above 20 percent
10:08  On-call acknowledged, incident declared SEV1
10:15  Cause suspected: new config flag
10:20  Rollback to v1.7.4 started
10:30  Error rate back to normal
10:50  Confirmed stable, incident closed

Root cause (5 whys): ...
Trigger: ...
Contributing factors: no staging test of that flag; alert fired 3 min late
What went well: fast rollback, clear updates
What went badly: no canary release
Where we got lucky: happened outside peak hours

Action items (each has owner and date)
1. Add canary deploy for config changes - <owner> - <date>
2. Alert on 5xx above 5 percent for 1 minute - <owner> - <date>
3. Add this scenario to the runbook - <owner> - <date>
~~~

## 3. Outage communication: the update schedule
- **Acknowledge within about 10 minutes** of declaring the incident, even if you know little.
- **Update on a fixed schedule** (every 30 minutes for SEV1, or sooner) and say the time of the next update, even when nothing has changed.
- **Say what you know, what you do not know, and what you are doing.** No guessing about the cause in public.
- **Plain language, no blame, no jargon**, and the customer impact first.
- **Close the loop**: a resolved message, then a short summary after the review.
Atlassian's incident handbook recommends pre-written templates because writing under pressure is hard, and putting status on a dedicated status page so users and support do not need to ask.

### Templates you can copy
~~~
INVESTIGATING
We are investigating an issue where some users cannot log in. Our team is working on it. Next update by 10:30 IST.

IDENTIFIED
We found the cause: a recent change to the login service. We are rolling it back. Next update by 11:00 IST.

MONITORING
The fix is in place and login is working again. We are watching the system closely. Next update by 11:30 IST.

RESOLVED
The login issue is resolved as of 10:50 IST. Users could not log in between 10:05 and 10:50 IST. We will share a summary within 3 working days.
~~~

### Internal message to your own team or manager
~~~
[SEV1] Login outage - 10:15 update
Impact: all users, login only
Status: cause suspected (v1.8.0 config), rollback in progress
Owner: <name>   Comms: <name>
Next update: 10:45
Need: approval to roll back production
~~~

## 4. Practice plan
1. Copy the runbook template and write two real ones from servers you manage.
2. Do one game-day from the incident lesson and fill the RCA template.
3. Write the four update messages for it.
4. Convert the RCA into a 2 minute STAR story and say it aloud.
`
},
}
