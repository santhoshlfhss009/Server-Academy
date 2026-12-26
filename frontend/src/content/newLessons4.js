// Full lesson: troubleshooting, RCA, rollback, runbooks, outage communication
const R = String.raw;
export const NEW4 = [
{
id: 'incident-rca', title: 'Troubleshooting, RCA, rollback, runbooks and outage communication', track: 'Incident and interview', days: [], time: '150 min', vtracks: ['incident'],
sections: {
intro: R`
## What you will learn
How a good engineer behaves when production breaks: stabilise first, find the cause with evidence, write it down so it never repeats, and keep everyone informed. MNC interviews test this more than tool names.

## Four jobs in every incident
1. **Restore service** (mitigate). Root cause can wait; customers cannot.
2. **Find the cause** with evidence, not guesses.
3. **Communicate** on a fixed schedule.
4. **Learn** with a blameless post-incident review (RCA) and real fixes.
`,
concept: R`
## Severity levels (agree these in advance)
- **SEV1**: full outage or data loss or security breach. All hands, update every 15 to 30 minutes.
- **SEV2**: major feature broken or heavy slowness for many users. Update every 30 to 60 minutes.
- **SEV3**: minor or workaround exists. Fix in working hours.

## Roles (even a small team should name them)
- **Incident commander**: coordinates, makes decisions, does not type commands.
- **Operations or technical lead**: investigates and fixes.
- **Communications lead**: writes the updates.
- **Scribe**: keeps a timestamped log of what was tried.
One person can hold two roles in a small team, but name them aloud.

## The troubleshooting method
1. **Define the symptom exactly**: what, since when, how many users, which endpoints.
2. **Ask what changed**: deploy, config, certificate, disk, traffic, a dependency, DNS, cron job.
3. **Look from the outside in**: DNS, then load balancer or Nginx, then app, then database, then disk, CPU, memory and network.
4. **Form one hypothesis at a time, test it, write the result.**
5. **Mitigate**: roll back, restart, scale up, fail over, or block bad traffic. Choose the least risky action that restores service.
6. **Verify** with the same measure that showed the problem.

## Rollback versus fix-forward
- **Roll back** when the incident started with a deploy and a known-good version exists. It is usually the fastest and safest.
- **Fix forward** when rollback is impossible (a database change cannot be undone) or the fix is tiny and well tested.
- Prepare rollback before deploying: keep the previous image tag, keep database changes backward compatible, and rehearse it.

## RCA: root cause analysis
A cause is "root" when fixing it stops the whole class of failure from returning. Use the **5 Whys**:
- Site was down. Why? Disk was full.
- Why? Logs grew without limit. Why? Log rotation was never set on the new server. Why? It was not in the build checklist. Why? Servers are built by hand.
- Root cause: manual server builds with no checklist or automation. Fix: Ansible or Terraform build, plus a disk alert.
Rules: blameless (study the system, not the person), separate **trigger** (what started it) from **contributing factors** (why it was possible and why it was not caught), and every action item needs an owner and a date.
`,
why: R`
Interviewers ask "tell me about an incident you handled". A clear story with timeline, cause, fix and prevention shows seniority more than any certificate.
`,
commands: R`
## The 60-second triage on a Linux server
~~~ bash
uptime                       # load average vs number of CPUs (nproc)
free -h                      # memory and swap
df -hT; df -i                # disk space and inodes
ss -s; ss -tlnp              # sockets, listening ports
systemctl --failed           # failed services
journalctl -p err --since "30 min ago" | tail -50
dmesg -T | tail -30          # kernel messages (OOM killer, disk errors)
top -o %CPU -b -n1 | head -15
~~~

## Web path
~~~ bash
curl -sS -o /dev/null -w "%{http_code} dns=%{time_namelookup}s connect=%{time_connect}s ttfb=%{time_starttransfer}s total=%{time_total}s\n" https://app.example.com/
sudo nginx -t
sudo tail -n 100 /var/log/nginx/error.log
awk '{print $9}' /var/log/nginx/access.log | sort | uniq -c | sort -rn   # count status codes
dig app.example.com +short
openssl s_client -connect app.example.com:443 -servername app.example.com </dev/null 2>/dev/null | openssl x509 -noout -dates
~~~

## App and containers
~~~ bash
docker ps -a; docker logs --tail 200 app; docker inspect app --format '{{.State.ExitCode}} {{.State.OOMKilled}}'
docker stats --no-stream
journalctl -u app --since "1 hour ago" | grep -iE "error|exception|timeout" | tail
jcmd PID Thread.print | head -50       # Java thread dump
~~~

## Database
~~~ bash
mysql -e "SHOW FULL PROCESSLIST;"                  # long-running queries
mysql -e "SHOW ENGINE INNODB STATUS\G" | head -80  # locks and deadlocks
mysql -e "SHOW GLOBAL STATUS LIKE 'Threads_connected'; SHOW VARIABLES LIKE 'max_connections';"
~~~

## Rollback commands (practise before you need them)
~~~ bash
# Docker Compose: go back to the previous image tag
sed -i 's#myapp:1.8.0#myapp:1.7.4#' docker-compose.yml
docker compose pull && docker compose up -d
# Kubernetes
kubectl rollout undo deploy/web && kubectl rollout status deploy/web
# Git (code or config)
git revert abc123 && git push
# Nginx config
sudo cp /etc/nginx/conf.d/app.conf.bak /etc/nginx/conf.d/app.conf && sudo nginx -t && sudo systemctl reload nginx
~~~
Always take a backup of a file or database before changing it during an incident.

## Capture evidence before restarting
~~~ bash
mkdir -p /root/incident-$(date +%F-%H%M) && cd /root/incident-*
ps auxf > ps.txt; ss -tanp > ss.txt; free -h > mem.txt; df -h > disk.txt
journalctl --since "2 hours ago" > journal.txt; dmesg -T > dmesg.txt
docker logs app > app.log 2>&1
~~~
A restart often removes the evidence you need for the RCA.
`,
labs: R`
## Game day lab (practice VM, never production)
Work with a friend or alone with a timer. Break the VM on purpose, then follow the method and write the log.
1. **Disk full**: {{fallocate -l 5G /var/bigfile}} on a small disk. Find it with {{du}}, fix, and add a disk alert.
2. **Expired or wrong certificate**: point Nginx at a bad certificate path, see the error, restore from backup.
3. **Bad deploy**: deploy a container version that crashes on start. Roll back. Time how long it took.
4. **App down because the DB is unreachable**: block port 3306 with a firewall rule, diagnose from the app logs, remove the rule.
5. **High CPU**: run {{yes > /dev/null &}} several times, find it with top, kill it, then explain what alert would have caught it.
For each one write: timeline, symptom, cause, fix, prevention (use the RCA template below).
`,
mistakes: R`
- **Changing many things at once**, so you do not know what fixed it.
- **Restarting first, investigating later**: evidence lost.
- **Hero debugging in silence**: nobody knows the status and two people try conflicting fixes.
- **No rollback plan before deploy.**
- **Blaming a person** in the RCA, so people hide problems next time.
- **Action items with no owner or date**: the same outage returns.
- **Runbooks nobody tested**: commands are outdated.
`,
assignment: R`
1. Pick one incident from your own work (real or from the lab). Write the full RCA using the template.
2. Write a runbook for "disk 90 percent full" and test it on a practice VM.
3. Write three outage updates (investigating, identified, resolved) for a fictional login outage.
4. Turn the incident into one STAR story (see the Interview page).
`,
},
checks: ['Ran the 60-second triage on a practice VM', 'Did a rollback and timed it', 'Wrote a blameless RCA with 5 whys and action items', 'Wrote and tested a runbook', 'Wrote three outage updates with a next-update time'],
interview: [
 ['Tell me about a production incident you handled.', 'Use STAR: situation (what broke, impact), task (your role), action (triage steps in order, mitigation, who you informed), result (time to restore, root cause, prevention you added). Give real numbers.'],
 ['The site is down. What are your first five steps?', 'Confirm and scope the impact, check what changed recently, look at monitoring and logs from the edge inward (DNS, Nginx, app, DB, disk), mitigate by the safest action such as rollback, then verify and communicate.'],
 ['Rollback or fix forward?', 'Roll back if the problem began with a deploy and a known-good version exists. Fix forward if rollback is unsafe (for example an irreversible database change) and the fix is small and tested.'],
 ['What is a blameless post-mortem?', 'A review focused on how the system and process allowed the failure, not on who made the mistake. It produces timelines, root cause, contributing factors and owned action items.'],
 ['How do you communicate during an outage?', 'Acknowledge fast, give plain-language impact, state what you know and do not know, promise the next update time and keep it, then post a resolution message and a later summary.'],
],
quiz: [
 { q: 'First priority in a SEV1 incident?', o: ['Find the root cause', 'Restore service safely', 'Write the RCA', 'Blame the deployer'], a: 1, w: 'Mitigate first; investigate the root cause after service is back.' },
 { q: 'What does a blameless RCA focus on?', o: ['Who made the mistake', 'How the system allowed the failure', 'Hiding the incident', 'Only the trigger'], a: 1, w: 'Blameless reviews study systems and process.' },
 { q: 'Best first move if the outage began right after a deploy?', o: ['Rebuild the database', 'Roll back to the last good version', 'Restart every server', 'Wait'], a: 1, w: 'A rollback is usually the fastest, lowest-risk mitigation.' },
 { q: 'Why capture logs before restarting?', o: ['Restarts are forbidden', 'A restart can erase evidence needed for the RCA', 'To save disk', 'To speed up the restart'], a: 1, w: 'In-memory state and some logs disappear on restart.' },
],
},
];
