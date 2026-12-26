// Full lessons, batch 2: LVM, Bash, MySQL backup, IBM VPC, Kubernetes, Terraform
const R = String.raw;
export const NEW2 = [
{
id: 'lvm', title: 'Disks, filesystems, mounts and LVM', track: 'Linux and RHEL core', days: [40, 41, 42, 43, 44], time: '120 min', vtracks: ['storage'],
sections: {
intro: R`
## What you will learn
How Linux sees disks, how to partition, format and mount them, and how LVM lets you grow a volume without downtime. This is how you add space to a full {{/var/lib/mysql}} or {{/docker}} at 2 AM.

!! Partitioning and formatting destroy data. Practise only on an empty extra disk of a test VSI. Run {{lsblk}} and read the device name twice before every destructive command.
`,
concept: R`
## Layers (bottom to top)
Disk ({{/dev/vdb}}), then partition ({{/dev/vdb1}}) or the whole disk, then **PV** (physical volume), then **VG** (volume group, a pool), then **LV** (logical volume, what you format), then filesystem (XFS on RHEL), then a mount point.

- **XFS** can grow but never shrink. **ext4** can do both offline.
- Mount by **UUID**, not {{/dev/vdb}}, because device names can change.
- {{/etc/fstab}} columns: device, mount point, type, options, dump (0), fsck order (0 for XFS). Add {{nofail}} on data disks so a missing disk does not stop the boot.
- **Inodes**: each file uses one. A disk can be "full" with free space if inodes run out ({{df -i}}).
`,
why: R`
Disk full is an outage. With LVM you extend online. A wrong fstab line can leave a server unbootable, which on a cloud VSI means console recovery.
`,
commands: R`
## Look first
~~~ bash
lsblk -f                 # -f: show filesystem type, UUID, mount point
df -hT                   # -h human sizes; -T filesystem type
df -i                    # inode usage
du -xh --max-depth=1 /var | sort -h   # -x stay on one filesystem; find what is big
blkid                    # UUIDs
~~~

## Build LVM on a new empty disk /dev/vdb
~~~ bash
sudo pvcreate /dev/vdb                  # mark the disk as a PV
sudo vgcreate vg_data /dev/vdb          # make a pool
sudo lvcreate -n lv_mysql -L 50G vg_data    # -n name, -L size
sudo lvcreate -n lv_docker -l 100%FREE vg_data   # -l 100%FREE: use all remaining extents
sudo mkfs.xfs /dev/vg_data/lv_mysql     # format (destroys data)
sudo mkdir -p /var/lib/mysql
sudo mount /dev/vg_data/lv_mysql /var/lib/mysql
sudo blkid /dev/vg_data/lv_mysql        # copy the UUID
echo 'UUID=PASTE-UUID /var/lib/mysql xfs defaults,nofail 0 0' | sudo tee -a /etc/fstab
sudo mount -a && echo fstab OK          # test fstab BEFORE rebooting
pvs; vgs; lvs                           # short status
~~~

## Grow online (the 2 AM command set)
~~~ bash
# 1. add space: bigger cloud volume, or a new disk
sudo pvcreate /dev/vdc && sudo vgextend vg_data /dev/vdc
# 2. grow the LV and the filesystem together
sudo lvextend -r -L +20G /dev/vg_data/lv_mysql   # -r: also resize the filesystem (xfs_growfs)
# if you grew the cloud disk itself: sudo pvresize /dev/vdb  first
df -h /var/lib/mysql
~~~

## Snapshots (consistent backup helper)
~~~ bash
sudo lvcreate -s -n snap1 -L 5G /dev/vg_data/lv_mysql   # -s: snapshot; 5G holds changes while it exists
sudo lvremove /dev/vg_data/snap1                          # remove it when done, or it fills up
~~~
`,
labs: R`
## Lab on a test VSI with an extra 10 GB volume
1. {{lsblk}}: identify the empty disk. Create PV, VG, one LV of 5 GB, XFS, mount at {{/mnt/data}}.
2. Write a 1 GB file with {{dd if=/dev/zero of=/mnt/data/big bs=1M count=1000}}.
3. Extend the LV by 3 GB with {{lvextend -r}} while the file exists. Confirm with {{df -h}}.
4. Add the fstab line with the UUID and {{nofail}}. Run {{mount -a}}, then reboot and confirm it mounts.
5. Fill inodes on a small ext4 test to see "No space left" with free space ({{df -i}}).
`,
mistakes: R`
- **Using /dev/vdb in fstab**: names change. Use UUID.
- **Not testing fstab** with {{mount -a}}: a typo breaks boot.
- **Trying to shrink XFS**: not supported. Plan capacity upward.
- **Forgetting -r** on lvextend: LV grows but df shows old size until {{xfs_growfs}}.
- **Leaving snapshots**: they fill up and become invalid.
`,
assignment: R`
1. Write the runbook "database disk 90 percent full": the five commands in order.
2. Draw PV, VG, LV for your DB VSI plan, with sizes and growth headroom.
`,
},
checks: ['Create PV, VG, LV, XFS and mount it', 'Extend an LV online with -r', 'Add a UUID fstab line with nofail and test mount -a', 'Explain XFS cannot shrink', 'Use df -i and du to find a full disk cause'],
interview: [
 ['Why use LVM?', 'It pools disks, lets you resize volumes online and take snapshots without repartitioning.'],
 ['How do you grow /var/lib/mysql online?', 'Add or grow the disk, pvresize or vgextend, then lvextend -r. XFS grows with xfs_growfs.'],
 ['Why use UUID in fstab?', 'Device names can change between boots; the UUID is stable.'],
 ['df shows space free but writes fail. Why?', 'Inodes may be exhausted (df -i), or a quota, or a deleted file still held open by a process (lsof +L1).'],
 ['Can you shrink XFS?', 'No. Back up, recreate smaller and restore, or use ext4 if you need shrinking.'],
],
quiz: [
 { q: 'Which flag makes lvextend also resize the filesystem?', o: ['-s', '-r', '-n', '-f'], a: 1, w: '-r (--resizefs) grows the filesystem too.' },
 { q: 'Safest way to find a mount typo before reboot?', o: ['reboot', 'mount -a', 'fsck /', 'lsblk'], a: 1, w: 'mount -a mounts everything in fstab and shows errors.' },
 { q: 'Which filesystem can NOT be shrunk?', o: ['ext4', 'XFS', 'both can', 'neither'], a: 1, w: 'XFS only grows.' },
],
},
{
id: 'bash', title: 'Bash scripting for admins', track: 'Linux and RHEL core', days: [50, 51, 52, 53, 54], time: '120 min', vtracks: ['bash'],
sections: {
intro: R`
## What you will learn
Automate backups, health checks and cleanups safely. A good admin script is short, quits on error, logs what it did and can be run twice without harm (idempotent).
`,
concept: R`
## Must-know
- **Shebang**: first line {{#!/usr/bin/env bash}}. Make executable: {{chmod 750 script.sh}}.
- **Strict mode**: {{set -euo pipefail}} means exit on error (-e), error on unset variable (-u), fail a pipeline if any part fails (-o pipefail).
- **Quote variables**: {{"$var"}}. Unquoted variables break on spaces and are a security risk.
- **Exit codes**: 0 is success, anything else is failure. Check with {{$?}}.
- **Cron differs from your shell**: tiny PATH, no profile. Use full paths and redirect output to a log.
- **Locking** stops two copies running at once: {{flock}}.
`,
why: R`
Your nightly MySQL backup to IBM COS, log cleanup and health checks are scripts. A script that silently half-fails is worse than none.
`,
commands: R`
## Skeleton you can reuse
~~~ bash
#!/usr/bin/env bash
set -euo pipefail
IFS=$'\n\t'
LOG=/var/log/mybackup.log
exec 9>/var/lock/mybackup.lock
flock -n 9 || { echo "already running"; exit 1; }   # -n: do not wait

log(){ echo "$(date '+%F %T') $*" | tee -a "$LOG"; }
trap 'log "FAILED at line $LINENO"' ERR              # run on any error

DEST=/backup/$(date +%F)
mkdir -p "$DEST"
log "start"
mysqldump --single-transaction --routines --all-databases | gzip > "$DEST/all.sql.gz"
sha256sum "$DEST/all.sql.gz" > "$DEST/all.sql.gz.sha256"
find /backup -maxdepth 1 -type d -mtime +7 -exec rm -rf {} +     # keep 7 days
log "done"
~~~

## Building blocks
~~~ bash
name="web1"; echo "Host: $name"          # variables
read -r -p "Continue? [y/N] " ans        # input; -r: no backslash mangling
[[ "$ans" == "y" ]] || exit 0            # test
if [[ -f /etc/nginx/nginx.conf ]]; then echo ok; elif [[ -d /etc/nginx ]]; then echo dir; else echo none; fi
for f in /var/log/*.log; do wc -l "$f"; done
while read -r line; do echo "$line"; done < hosts.txt
case "$1" in start) echo s;; stop) echo p;; *) echo "usage: $0 start|stop"; exit 2;; esac
function check_disk(){ df --output=pcent / | tail -1 | tr -dc 0-9; }
arr=(a b c)                              # arrays: see the Arrays section of the Bash manual
$1 $2 $@ $#                              # args: first, second, all, count
~~~

## Copy and move data safely
~~~ bash
rsync -avh --dry-run /src/ user@host:/dst/   # --dry-run FIRST. -a archive (perms, times), -v verbose, -h human sizes
rsync -avh --delete --progress /src/ host:/dst/   # --delete makes dst identical: dangerous, check the dry run
scp -P 22 file user@host:/tmp/
sha256sum file                           # verify the copy matches
~~~

## Check scripts
~~~ bash
bash -n script.sh        # syntax check, runs nothing
shellcheck script.sh     # finds quoting bugs (dnf install ShellCheck from EPEL)
bash -x script.sh        # trace every command as it runs
~~~

## Cron line for the backup
~~~ bash
# crontab -e   (minute hour day month weekday command)
30 1 * * * /usr/local/bin/mybackup.sh >> /var/log/mybackup.cron.log 2>&1
~~~
`,
labs: R`
## Lab
1. Write {{diskcheck.sh}}: print a warning if any filesystem is above 85 percent. Use {{df --output=pcent,target}}.
2. Add {{set -euo pipefail}}, a log function, and a lock. Run two copies at once to see the lock work.
3. Run {{shellcheck}} and fix every warning.
4. Schedule with cron every 5 minutes, then check {{/var/log/cron}} and your log. Fix any "command not found" by using full paths.
5. Write a restore-test script that unpacks the backup into a temporary DB and counts rows.
`,
mistakes: R`
- **Unquoted variables** in {{rm -rf $DIR/}}: if DIR is empty this deletes /. Quote it and use {{set -u}}.
- **No full paths in cron**.
- **No lock**: two long backups overlap and slow the DB.
- **rsync --delete without --dry-run**.
- **Never testing restore**: a backup you cannot restore is not a backup.
`,
assignment: R`
Write a script that backs up one directory, verifies the checksum, deletes copies older than 7 days, logs every step, and send me the shellcheck output as clean.
`,
},
checks: ['Script exits on error with set -euo pipefail', 'shellcheck shows no warnings', 'flock prevents a second run', 'Cron runs it and logs output', 'rsync dry-run before the real run'],
interview: [
 ['What does set -euo pipefail do?', 'Exit on error, error on undefined variable, and a pipeline fails if any command in it fails.'],
 ['Why does a script work in the terminal but fail in cron?', 'Cron has a minimal environment and PATH, no profile. Use absolute paths and set variables inside the script.'],
 ['How do you stop two copies running?', 'Use flock on a lock file, or a systemd timer which does not overlap a running service.'],
 ['Single vs double quotes?', 'Double quotes expand variables; single quotes keep text literal. Always double-quote variables.'],
 ['What is idempotent?', 'Running it twice leaves the same final state as running it once.'],
],
quiz: [
 { q: 'Which line makes a script stop at the first failing command?', o: ['set -x', 'set -e', 'set +e', 'exit 0'], a: 1, w: 'set -e exits on error.' },
 { q: 'Safe habit before rsync --delete?', o: ['Nothing', '--dry-run', 'reboot', 'chmod 777'], a: 1, w: '--dry-run shows what would change.' },
 { q: 'Which tool finds common quoting bugs?', o: ['grep', 'shellcheck', 'tar', 'ss'], a: 1, w: 'shellcheck lints shell scripts.' },
],
},
{
id: 'mysql-backup', title: 'MySQL backup, restore, replication and cutover', track: 'Docker and applications', days: [93, 94, 95, 96, 99, 103, 104], time: '120 min', vtracks: ['mysql'],
sections: {
intro: R`
## What you will learn
How to take consistent backups, prove they restore, and move a database to a new server with the least downtime. This is the riskiest part of your Classic to VPC migration, so rehearse it.
`,
concept: R`
## Backup types
- **Logical** ({{mysqldump}}): SQL text. Portable, slower to restore, fine for small to medium DBs.
- **Physical** (Percona XtraBackup, LVM snapshot): copies data files. Fast for large DBs.
- **Binary logs (binlog)**: a record of changes since the last full backup, which allows point-in-time recovery.

## InnoDB consistency
{{--single-transaction}} takes a consistent snapshot of InnoDB tables without locking them. Use it for online backups.

## Replication for migration (GTID)
Seed the new server from a backup, then make it a **replica** of the old one so it catches up. When lag is zero, stop writes on the old server, wait for the replica to finish, promote the new one, and point the app at it. GTIDs make this position tracking simple.
`,
why: R`
Backups on the same server die with the server. Copy off-site (IBM COS), keep several generations, and run a restore drill every month.
`,
commands: R`
## Backup
~~~ bash
mysqldump --single-transaction --routines --triggers --events --all-databases \
  --set-gtid-purged=OFF | gzip > /backup/all-$(date +%F).sql.gz
# --single-transaction: consistent snapshot, no lock (InnoDB)
# --routines/--triggers/--events: include stored code, which is skipped by default
# --all-databases: every DB except you decide otherwise with --databases db1 db2
# credentials: use ~/.my.cnf (chmod 600), never type a password on the command line
sha256sum /backup/all-*.sql.gz > /backup/SHA256SUMS
~~~

## Restore into a TEST server first
~~~ bash
gunzip -c /backup/all-2026-12-01.sql.gz | mysql          # restore everything
mysql -e "SELECT COUNT(*) FROM mydb.orders;"              # compare with production
mysqlcheck --all-databases --check                        # table health
~~~

## Check settings
~~~ bash
mysql -e "SHOW VARIABLES LIKE 'log_bin'; SHOW VARIABLES LIKE 'gtid_mode'; SHOW VARIABLES LIKE 'innodb_buffer_pool_size';"
mysql -e "SHOW PROCESSLIST;"            # who is running what now
mysql -e "SHOW REPLICA STATUS\G"        # replica: Seconds_Behind_Source, errors (MySQL 8.0.22+)
~~~

## Cutover outline (write your own checked version)
~~~ text
1. New VPC DB restored from backup, replication running, lag near 0.
2. Announce maintenance. Put the app in maintenance mode.
3. On OLD: SET GLOBAL read_only=ON; SET GLOBAL super_read_only=ON;
4. Wait until the replica has applied everything (Seconds_Behind_Source = 0, GTID sets equal).
5. On NEW: STOP REPLICA; RESET REPLICA ALL; SET GLOBAL read_only=OFF;
6. Point the app config to the new private IP, start the app, run smoke tests.
7. Keep OLD read-only for rollback until sign-off.
~~~

## Ship backups off the server
~~~ bash
# IBM COS is S3 compatible. Install rclone or aws-cli, configure an HMAC key for a bucket with a write-only policy.
rclone copy /backup cos:my-bucket/mysql --checksum
~~~
`,
labs: R`
## Lab (two test VSIs or two containers, never production)
1. Create a sample DB with 100k rows. Take a {{mysqldump}} backup, restore it to a second MySQL, compare row counts and checksums.
2. Break the DB (drop a table), restore only that table from the dump.
3. Enable binlog and GTID. Do a point-in-time recovery of a deleted row.
4. Make the second server a replica, create writes on the first, watch {{SHOW REPLICA STATUS}}.
5. Rehearse the cutover steps and time them.
`,
mistakes: R`
- **Password on the command line**: visible in {{ps}}. Use an option file with 600 permission.
- **Backups only on the DB server**.
- **Never restoring**: you find out the dump is broken during the incident.
- **Forgetting routines/triggers/events**.
- **Cutover without read-only on the old server**: writes land in the wrong place (split brain).
`,
assignment: R`
1. Write the DB migration runbook with exact commands, timings, owner and rollback.
2. Run a full restore drill and record how long it took.
`,
},
checks: ['Take and verify a dump with a checksum', 'Restore on a separate server and compare counts', 'Explain --single-transaction', 'Read SHOW REPLICA STATUS', 'Write cutover and rollback steps'],
interview: [
 ['mysqldump vs XtraBackup?', 'mysqldump is logical, portable and slower to restore. XtraBackup copies data files, so it is faster for large databases.'],
 ['What does --single-transaction do?', 'It takes a consistent InnoDB snapshot without locking tables during the dump.'],
 ['How do you do point-in-time recovery?', 'Restore the last full backup, then replay binary logs up to the time just before the mistake with mysqlbinlog.'],
 ['How do you migrate a DB with minimal downtime?', 'Seed from backup, replicate to catch up, set old read-only, verify GTIDs match, promote new, switch the app, keep rollback.'],
 ['How do you know a backup is good?', 'Restore it regularly on another server and check counts, checksums and application tests.'],
],
quiz: [
 { q: 'Which flag gives a consistent online InnoDB dump?', o: ['--lock-all-tables only', '--single-transaction', '--no-data', '--quick'], a: 1, w: 'It uses one consistent snapshot transaction.' },
 { q: 'Where should the DB password for scripts live?', o: ['On the command line', 'In a 600 option file', 'In the crontab', 'In Git'], a: 1, w: 'A protected option file is not shown in the process list.' },
 { q: 'Before promoting the new DB you must:', o: ['Delete binlogs', 'Set the old read-only and let the replica catch up', 'Reboot', 'Drop all users'], a: 1, w: 'This prevents lost or split writes.' },
],
},
{
id: 'ibm-vpc', title: 'IBM Cloud VPC and VSI: build the 3-tier network', track: 'IBM Cloud VPC', days: [59, 60, 61, 62, 63, 64, 65, 66, 67, 68, 69], time: '120 min', vtracks: ['ibm', 'network'],
sections: {
intro: R`
## What you will learn
How to design and build your target: a VPC with Web, App and DB tiers, using public exposure only where needed.
!! Use a separate test VPC and the free or lowest-cost profiles. Delete resources after practice to avoid charges.
`,
concept: R`
## Parts
- **VPC**: your private, isolated network in a region. **Zones**: separate data centres in the region. **Subnets**: slices of the VPC range, each in one zone.
- **VSI**: virtual server. **Profile** = vCPU and RAM size. **Boot volume** plus optional **data volumes** (block storage, with an IOPS profile).
- **Security group**: stateful firewall on the VSI network interface. Allow rules only; reply traffic is automatic.
- **Network ACL**: stateless firewall on the subnet. Needs both directions.
- **Floating IP**: public IP attached to one VSI. **Public gateway**: lets private subnets reach the internet outward only.
- **Bastion host**: one hardened VSI that you SSH into first, then jump to private servers.

## Your 3-tier design
- Web subnet: Nginx, Floating IP, ports 80 and 443 from the internet, SSH only from your office IP or the bastion.
- App subnet: no public IP. Port 8080 only from the Web security group.
- DB subnet: no public IP. Port 3306 and 9000/8123 only from the App security group.
Reference security groups by **group**, not by IP, so rules survive IP changes.

## CIDR sizing
A /24 has 256 addresses; IBM reserves a few per subnet. Plan ranges that do not overlap Classic or your office networks, for example VPC {{10.20.0.0/16}}, web {{10.20.1.0/24}}, app {{10.20.2.0/24}}, db {{10.20.3.0/24}}.
`,
why: R`
A mistake in security groups either blocks your app or exposes your database. Design on paper first, then build.
`,
commands: R`
## IBM Cloud CLI (practice account)
~~~ bash
curl -fsSL https://clis.cloud.ibm.com/install/linux | sh      # install the CLI
ibmcloud login --sso                                          # --sso: browser login code
ibmcloud target -r us-south -g Default                        # region and resource group
ibmcloud plugin install vpc-infrastructure
ibmcloud is vpcs                                              # list VPCs
ibmcloud is subnets
ibmcloud is instances
ibmcloud is security-groups
ibmcloud is sg-rules SG_ID
ibmcloud is floating-ips
ibmcloud is volumes
~~~

## On the VSI after first login
~~~ bash
ssh -i ~/.ssh/id_ed25519 root@FLOATING_IP     # first login; then create a normal admin user and disable root login
ssh -J admin@BASTION_IP admin@10.20.2.5       # -J: jump through the bastion to a private server
ip a; ip r; ss -tlnp                          # interfaces, routes, listening ports
curl -s http://169.254.169.254/                # metadata service is not available on all images; do not rely on it
~~~

## Security group rules to write on paper first
~~~ text
sg-web : in 80,443 from 0.0.0.0/0 ; in 22 from BASTION-SG ; out all
sg-app : in 8080 from sg-web ; in 22 from BASTION-SG ; out all
sg-db  : in 3306 from sg-app ; in 22 from BASTION-SG ; out 443 (for COS backups)
~~~
`,
labs: R`
## Lab
1. Create a test VPC with three subnets in one zone using the CIDRs above.
2. Create security groups sg-web, sg-app, sg-db with the rules above.
3. Create a small VSI in each subnet (RHEL image, your SSH key). Attach a Floating IP only to the web VSI.
4. From your laptop SSH to web. From web, SSH to app. Confirm you cannot reach db from the internet.
5. Run a test with {{nc -zv app-ip 8080}} from web (allowed) and from the internet (blocked).
6. Snapshot a boot volume, then delete all test resources.
`,
mistakes: R`
- **Floating IP on app or DB servers**.
- **SSH open to 0.0.0.0/0** on all servers.
- **Overlapping CIDR with Classic** or your office VPN.
- **Forgetting the ACL is stateless** (ephemeral ports in the return path).
- **Skipping snapshots** before risky changes.
`,
assignment: R`
Draw your final VPC diagram with CIDRs, subnets, security groups and flows, in a private repo (no real IPs in a public repo).
`,
},
checks: ['Explain security group vs network ACL', 'Create 3 subnets and 3 security groups', 'Reach private servers only through a bastion', 'Explain why DB has no Floating IP', 'Delete test resources'],
interview: [
 ['Security group vs network ACL?', 'Security groups are stateful and attached to instances. Network ACLs are stateless, attached to subnets and need rules both ways.'],
 ['What is a Floating IP?', 'A public IPv4 address you attach to one VSI network interface so it is reachable from the internet.'],
 ['How do you reach a private server?', 'SSH through a bastion host (ssh -J) or over a VPN.'],
 ['Why reference security groups instead of IPs?', 'Rules follow the group, so adding servers or changing IPs needs no rule edits.'],
 ['How do you size a VPC CIDR?', 'Use a private range with room for growth, avoid overlap with other networks, and keep subnets per tier and zone.'],
],
quiz: [
 { q: 'Which firewall is stateless?', o: ['Security group', 'Network ACL', 'firewalld', 'None'], a: 1, w: 'Network ACLs must allow both directions.' },
 { q: 'Which servers get a Floating IP in your design?', o: ['All', 'Only the web/bastion tier', 'Only DB', 'None ever'], a: 1, w: 'Only what must be reached from the internet.' },
 { q: 'How do you reach the DB server for admin?', o: ['Open SSH to the world', 'ssh -J through the bastion', 'Add a Floating IP', 'Use telnet'], a: 1, w: 'A jump host keeps the DB private.' },
],
},
{
id: 'k8s', title: 'Kubernetes: architecture, workloads, networking and troubleshooting', track: 'DevOps toolchain', days: [115, 116, 117], time: '150 min', vtracks: ['k8s', 'docker'],
sections: {
intro: R`
## What you will learn
Kubernetes (K8s) runs containers across many machines and keeps them healthy. You do not need it for 3 VSIs today, but it is a standard skill, and your Helm project is moving to it.
Practise on a local cluster (minikube, kind, or k3s), not on production.
`,
concept: R`
## Architecture
- **Control plane**: API server (the front door), etcd (state database), scheduler (picks a node), controller manager (makes reality match the wanted state).
- **Nodes**: kubelet (runs pods), container runtime, kube-proxy (service networking).
- **Pod**: one or more containers sharing network and storage. The smallest unit. Pods are disposable.
- **Deployment**: keeps N copies of a pod and does rolling updates and rollbacks.
- **Service**: a stable name and IP in front of changing pods. Types: ClusterIP (inside), NodePort, LoadBalancer.
- **Ingress**: HTTP routing and TLS to Services.
- **ConfigMap / Secret**: settings and sensitive values. Secrets are only base64 by default; protect access with RBAC.
- **PersistentVolumeClaim**: a request for storage that outlives pods.
- **Namespace**: logical group; **RBAC**: who may do what.
Desired state in YAML, applied with {{kubectl apply -f}}, and the controllers do the rest.
`,
why: R`
Most K8s incidents are CrashLoopBackOff, ImagePullBackOff, Pending pods and Services with no endpoints. A fixed checklist solves nearly all of them.
`,
commands: R`
## Local practice cluster
~~~ bash
minikube start --driver=docker       # or: kind create cluster
kubectl cluster-info
kubectl get nodes -o wide
~~~

## A Deployment and Service
~~~ yaml
apiVersion: apps/v1
kind: Deployment
metadata: { name: web }
spec:
  replicas: 2
  selector: { matchLabels: { app: web } }
  template:
    metadata: { labels: { app: web } }
    spec:
      containers:
        - name: web
          image: nginx:1.27
          ports: [{ containerPort: 80 }]
          resources:
            requests: { cpu: 100m, memory: 128Mi }
            limits:   { cpu: 500m, memory: 256Mi }
          readinessProbe: { httpGet: { path: /, port: 80 }, initialDelaySeconds: 3 }
---
apiVersion: v1
kind: Service
metadata: { name: web }
spec:
  selector: { app: web }
  ports: [{ port: 80, targetPort: 80 }]
~~~

## kubectl you will use daily
~~~ bash
kubectl apply -f web.yaml                 # create or update from a file
kubectl get pods -o wide                  # -o wide: node and IP
kubectl get all -n mynamespace            # -n: namespace
kubectl describe pod POD                  # EVENTS at the bottom explain most failures
kubectl logs POD -f --previous            # -f follow; --previous: logs of the crashed container
kubectl exec -it POD -- sh                # shell inside
kubectl port-forward svc/web 8080:80      # test a Service from your laptop
kubectl scale deploy web --replicas=4
kubectl set image deploy/web web=nginx:1.27.1     # rolling update
kubectl rollout status deploy/web
kubectl rollout undo deploy/web           # roll back
kubectl get events --sort-by=.lastTimestamp
kubectl top pods                          # needs metrics-server
kubectl delete -f web.yaml
~~~

## Troubleshooting checklist
~~~ text
Pending           : describe pod, look at Events: not enough CPU/memory, no PVC, node selector.
ImagePullBackOff  : wrong image name or tag, or missing registry secret.
CrashLoopBackOff  : kubectl logs --previous; bad config, missing env, failing probe, OOMKilled.
Service no answer : kubectl get endpoints svc; if empty, the selector labels do not match pod labels.
~~~
`,
labs: R`
## Lab (local cluster only)
1. Start minikube or kind. Apply the YAML. Port-forward and open the page.
2. Scale to 4, delete a pod, and watch it come back.
3. Update the image to a bad tag, observe ImagePullBackOff, then {{rollout undo}}.
4. Break the Service selector label, see empty endpoints, fix it.
5. Add a memory limit of 10Mi to a heavy container and observe OOMKilled in {{describe}}.
`,
mistakes: R`
- **No resource requests or limits**: one pod starves a node.
- **Using the :latest tag**.
- **Treating Secrets as encrypted**: restrict RBAC and enable encryption at rest.
- **Running as root** and privileged pods.
- **Editing pods by hand**: change the Deployment YAML in Git instead.
`,
assignment: R`
Convert your docker-compose app (app + redis) to Kubernetes YAML on a local cluster and note what changed.
`,
},
checks: ['Apply a Deployment and Service', 'Do a rolling update and rollback', 'Debug CrashLoopBackOff with logs --previous', 'Find empty Service endpoints', 'Explain pod, deployment, service, ingress'],
interview: [
 ['Pod vs Deployment?', 'A pod is one running unit. A Deployment manages replicas of pods, rolling updates and rollbacks.'],
 ['What does a Service do?', 'It gives pods a stable virtual IP and DNS name and load-balances to the pods that match its selector.'],
 ['A pod is in CrashLoopBackOff. Steps?', 'describe pod, logs --previous, check env/config/probes and memory limit, fix the Deployment and re-apply.'],
 ['Requests vs limits?', 'Requests are what the scheduler reserves; limits are the maximum the container may use.'],
 ['What is etcd?', 'The key-value database holding all cluster state. Back it up.'],
],
quiz: [
 { q: 'Which command rolls back a bad update?', o: ['kubectl rollout undo', 'kubectl restart node', 'kubectl drain', 'kubectl cp'], a: 0, w: 'rollout undo returns to the previous revision.' },
 { q: 'Service has no endpoints. Likely cause?', o: ['Disk full', 'Selector does not match pod labels', 'Wrong kernel', 'DNS TTL'], a: 1, w: 'Endpoints list pods that match the selector.' },
 { q: 'See logs of the previous crashed container:', o: ['kubectl logs --previous', 'kubectl get logs', 'kubectl top', 'kubectl taint'], a: 0, w: '--previous reads the last terminated container.' },
],
},
{
id: 'terraform', title: 'Terraform: infrastructure as code for IBM Cloud', track: 'DevOps toolchain', days: [118, 119], time: '120 min', vtracks: ['terraform', 'ibm'],
sections: {
intro: R`
## What you will learn
Terraform describes infrastructure in files, shows a plan of what will change, and applies it. You can rebuild the whole VPC from Git instead of clicking in the console.
!! Practise in a test account. {{terraform destroy}} deletes real resources. Never commit {{*.tfstate}} or API keys.
`,
concept: R`
- **Provider**: plugin for a platform. For IBM Cloud: {{IBM-Cloud/ibm}}.
- **Resource**: one thing to create ({{ibm_is_vpc}}, {{ibm_is_subnet}}, {{ibm_is_instance}}).
- **Data source**: read something that exists.
- **Variables / outputs**: inputs and results. **Modules**: reusable folders.
- **State**: Terraform's memory of what it manages ({{terraform.tfstate}}). It can hold secrets. Store it in a remote backend with locking (for example an IBM COS bucket) and never in Git.
- **Workflow**: write, {{init}}, {{plan}}, review, {{apply}}.
- **Drift**: someone changed things in the console; plan shows the difference.
`,
why: R`
Rebuilding three servers by clicking is error-prone. With code, a second environment or a disaster rebuild is the same command.
`,
commands: R`
## Files
~~~ hcl
# versions.tf
terraform {
  required_providers {
    ibm = { source = "IBM-Cloud/ibm", version = "~> 1.60" }
  }
}
provider "ibm" {
  region = var.region
  # the API key comes from the environment: export IC_API_KEY=... (never write it here)
}

# variables.tf
variable "region" { default = "us-south" }

# main.tf
resource "ibm_is_vpc" "main" {
  name = "test-vpc"
}
resource "ibm_is_subnet" "web" {
  name                     = "web"
  vpc                      = ibm_is_vpc.main.id
  zone                     = "us-south-1"
  total_ipv4_address_count = 256
}
output "vpc_id" { value = ibm_is_vpc.main.id }
~~~

## Commands
~~~ bash
export IC_API_KEY="..."        # in your shell only; use a read/limited key for practice
terraform fmt                  # format code
terraform init                 # download providers; run in each new folder
terraform validate             # syntax check
terraform plan -out tf.plan    # preview; -out saves the exact plan
terraform apply tf.plan        # apply the saved plan
terraform state list           # what is managed
terraform output
terraform destroy              # DELETE everything in this state (read the plan!)
~~~

## .gitignore for Terraform
~~~ bash
printf "*.tfstate\n*.tfstate.*\n.terraform/\n*.tfvars\ncrash.log\n" > .gitignore
~~~
`,
labs: R`
## Lab
1. Create the files above, {{init}}, {{plan}}, read the plan line by line, {{apply}} and see the VPC in the console.
2. Change the subnet size, run plan, and see "update in place" vs "must be replaced".
3. Change something in the console by hand, run plan, and observe drift.
4. Add a security group and one small VSI. Destroy everything at the end.
`,
mistakes: R`
- **Committing state or tfvars** with keys.
- **Applying without reading the plan**: look for "destroy" and "replace".
- **Two people applying at once** with local state. Use a remote backend with locking.
- **Hard-coding secrets** in .tf files.
- **Editing resources in the console** and ignoring drift.
`,
assignment: R`
Write Terraform for your final VPC (3 subnets, 3 security groups) in a private repo, with no secrets, and a README with plan and apply steps.
`,
},
checks: ['Run init, plan, apply on a test VPC', 'Explain state and why it is not in Git', 'Spot replace vs update in a plan', 'Destroy test resources', 'Keep API keys out of files'],
interview: [
 ['What is Terraform state?', 'The record mapping your code to real resources. It can contain secrets, so keep it in a locked remote backend, not in Git.'],
 ['What does terraform plan do?', 'It compares code, state and reality, and shows the changes without applying them.'],
 ['What is drift?', 'Real infrastructure differs from the code or state because of manual changes.'],
 ['Why modules?', 'Reuse and consistency: the same VPC module for test and production.'],
 ['Terraform vs Ansible?', 'Terraform provisions infrastructure (create servers and networks). Ansible configures what runs on servers. They are often used together.'],
],
quiz: [
 { q: 'Which command previews changes?', o: ['terraform apply', 'terraform plan', 'terraform fmt', 'terraform output'], a: 1, w: 'plan shows changes without applying.' },
 { q: 'Where should the API key live?', o: ['main.tf', 'Git', 'An environment variable or secret store', 'The README'], a: 2, w: 'Keep secrets out of code.' },
 { q: 'Which files must never be committed?', o: ['main.tf', '*.tfstate and *.tfvars with secrets', 'variables.tf', 'README'], a: 1, w: 'State and tfvars can contain secrets.' },
],
},
];
