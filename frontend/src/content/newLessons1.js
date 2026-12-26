// Full lessons, batch 1: Git, CI/CD, Docker, Nginx+SSL
const R = String.raw;
export const NEW1 = [
{
id: 'git', title: 'Git and GitHub: version control for servers and config', track: 'DevOps toolchain', days: [112, 113, 114], time: '120 min', vtracks: ['git'],
sections: {
intro: R`
## What you will learn
Git records every change to a file so you can see who changed what, go back to any older version, and work with other people without overwriting them. GitHub is a website that stores a Git repository online.

## Why a sysadmin needs it
- Nginx configs, scripts, docker-compose files and Terraform code belong in Git, not only on the server.
- When a change breaks production, {{git log}} and {{git diff}} tell you exactly what changed, and {{git revert}} undoes it.
- Every CI/CD tool (GitHub Actions, Jenkins) starts from a Git push.

!! This course repo is PUBLIC. Never commit passwords, private keys, .env files, real company IPs or database URLs. If you ever do, rotate the secret immediately; deleting the file later does NOT remove it from history.
`,
concept: R`
## The three areas
1. **Working directory**: the files you edit.
2. **Staging area (index)**: the changes you chose for the next commit ({{git add}}).
3. **Repository**: the saved history of commits ({{git commit}}).

## Key words
- **Commit**: a saved snapshot with a message, an author and a unique ID (hash).
- **Branch**: a movable pointer to a line of commits. {{main}} is the default. Create a branch for each change.
- **Remote**: another copy of the repo, usually {{origin}} on GitHub.
- **Clone / fetch / pull / push**: copy a repo / download new commits / download and merge / upload your commits.
- **Merge vs rebase**: merge joins two branches with a merge commit; rebase replays your commits on top of another branch for a straight history. Never rebase commits that others already pulled.
- **Pull request (PR)**: a request on GitHub to merge your branch, with review and automatic checks.

## Authentication on GitHub
Passwords do not work for git over HTTPS. Use a **personal access token (PAT)** or an **SSH key**. SSH key is best for a server: {{ssh-keygen -t ed25519}}, add the public key in GitHub Settings, SSH and GPG keys.
`,
why: R`
A server whose config is only on the server is a single point of failure. In Git you get history, review, backup and rollback. For the Classic to VPC migration, the Nginx, Docker and cron files should all live in a private repo so you can rebuild a server in minutes.
`,
commands: R`
## First-time setup
~~~ bash
git config --global user.name  "Your Name"      # name stored in every commit
git config --global user.email "you@example.com" # email stored in every commit
git config --global init.defaultBranch main      # new repos start on main
git config --list                                # show all settings
~~~

## Start or copy a repo
~~~ bash
git init                       # make the current folder a repo
git clone URL                  # copy a remote repo (creates a folder)
git clone --depth 1 URL        # --depth 1: only the latest commit (faster, smaller)
git clone -b dev URL           # -b: check out the branch dev
~~~

## Daily loop
~~~ bash
git status                     # what changed? what is staged?
git status -s                  # -s: short, one line per file
git add file.conf              # stage one file
git add -p                     # -p: choose pieces (hunks) interactively
git add .                      # stage everything in this folder (check git status first)
git commit -m "Fix nginx timeout"   # -m: message on the command line
git commit -am "msg"           # -a: also stage already-tracked modified files
git commit --amend             # change the last commit (only if not pushed)
git log --oneline --graph --all     # --oneline: one line each; --graph: draw branches; --all: every branch
git log -p -- nginx.conf       # -p: show the patch; -- file: only that file
git diff                       # unstaged changes
git diff --staged              # staged changes (what the next commit will contain)
git show abc123                # one commit in full
~~~

## Branches
~~~ bash
git branch                     # list local branches
git switch -c fix-ssl          # -c: create and switch
git switch main                # go back
git merge fix-ssl              # merge fix-ssl into the branch you are on
git branch -d fix-ssl          # -d: delete merged branch (-D forces)
~~~

## Remotes
~~~ bash
git remote -v                  # -v: show URLs
git remote add origin URL      # name a remote
git push -u origin main        # -u: remember origin/main as the default for later plain git push
git pull --rebase              # download and replay your commits on top (clean history)
git fetch --prune              # download info; --prune removes deleted remote branches locally
~~~

## Undo safely
~~~ bash
git restore file.conf          # throw away unstaged changes in a file (cannot be undone!)
git restore --staged file.conf # unstage, keep the edit
git revert abc123              # new commit that cancels abc123 (safe on shared branches)
git stash                      # put dirty work aside
git stash pop                  # bring it back
git reset --hard HEAD~1        # DANGER: drop last commit and its changes
git reflog                     # every place HEAD has been: your safety net for mistakes
~~~

## .gitignore (never commit secrets)
~~~ bash
printf ".env\n*.pem\n*.key\nnode_modules/\n*.log\n" > .gitignore
git rm --cached .env           # stop tracking a file you committed by mistake (then rotate the secret)
~~~
`,
labs: R`
## Lab: version your server config (practice VM only)
1. Make a repo: {{mkdir ~/server-config && cd ~/server-config && git init}}
2. Copy a config: {{cp /etc/hosts .}}, then {{git add hosts && git commit -m "Add hosts"}}
3. Edit hosts, run {{git diff}}, commit again. Run {{git log --oneline}}.
4. Break something on purpose, then recover with {{git restore hosts}} (uncommitted) and {{git revert HEAD}} (committed).
5. Create a branch {{git switch -c experiment}}, commit, switch back, {{git merge experiment}}.
6. Create an empty repo on GitHub, {{git remote add origin ...}}, {{git push -u origin main}} using an SSH key.
7. Make a merge conflict: edit the same line on two branches, merge, open the file, fix the {{<<<<<<<}} markers, {{git add}}, {{git commit}}.
`,
mistakes: R`
- **Committing secrets**: add a .gitignore before the first commit. If leaked, rotate the key first, clean history second.
- **git add . in the wrong folder**: always run {{git status}} before committing.
- **Force push on a shared branch** ({{git push --force}}): rewrites history for everyone. Use {{--force-with-lease}} on your own branch only.
- **Detached HEAD** after checking out a commit: create a branch ({{git switch -c rescue}}) before doing more work.
- **403 on push**: you are logged in as another GitHub account. Check {{git remote -v}} and the credential helper.
`,
assignment: R`
1. Put your Nginx config, one docker-compose file and one backup script from a practice VM in a PRIVATE GitHub repo with a .gitignore.
2. Make three commits with clear messages and one pull request from a branch.
3. Write the five commands you would use to see who changed a file last week and undo it.
`,
},
checks: ['Create a repo, commit twice, and read git log --oneline', 'Create a branch, merge it, and resolve one conflict', 'Push to GitHub with an SSH key', 'Recover a deleted file using git restore', 'Explain git revert vs git reset'],
interview: [
 ['What is the difference between git fetch and git pull?', 'fetch downloads new commits but does not change your files. pull is fetch plus merge (or rebase). Use fetch first when you want to look before merging.'],
 ['Merge vs rebase?', 'Merge keeps the true history and adds a merge commit. Rebase rewrites your commits on top of another branch for a linear history. Do not rebase shared commits.'],
 ['How do you undo a commit that is already pushed?', 'git revert <hash>, which adds a new commit that cancels it. Do not reset and force push on a shared branch.'],
 ['What is a pull request?', 'A GitHub request to merge a branch, where teammates review the diff and automated checks run before the merge.'],
 ['You committed a password. What do you do?', 'Rotate the password immediately, remove it from the code and add it to .gitignore, then clean history (git filter-repo) if needed. Assume it is already copied.'],
],
quiz: [
 { q: 'Which command shows what the next commit will contain?', o: ['git diff', 'git diff --staged', 'git log', 'git stash'], a: 1, w: 'git diff --staged compares the staging area to the last commit.' },
 { q: 'Safest way to undo a pushed commit on a shared branch?', o: ['git reset --hard + force push', 'git revert', 'delete the repo', 'git clean'], a: 1, w: 'revert adds a new commit and keeps history intact.' },
 { q: 'What does git push -u origin main do beyond pushing?', o: ['Deletes main', 'Sets origin/main as the upstream so plain git push works', 'Updates Git', 'Unstages files'], a: 1, w: '-u records the upstream branch.' },
 { q: 'Which file stops secrets being committed?', o: ['.gitignore', 'README.md', 'LICENSE', '.gitkeep'], a: 0, w: '.gitignore lists files Git should not track (it does not remove files already tracked).' },
],
},
{
id: 'cicd', title: 'CI/CD with GitHub Actions: build, test and deploy automatically', track: 'DevOps toolchain', days: [113], time: '120 min', vtracks: ['cicd', 'git'],
sections: {
intro: R`
## What you will learn
CI (continuous integration) means every push is built and tested automatically. CD (continuous delivery or deployment) means a passing build is released automatically (or with one click). GitHub Actions does both inside GitHub, free for public repos and with a monthly free allowance for private repos.

You already use it: this very site is built and published by {{.github/workflows/pages.yml}}.
`,
concept: R`
## The pieces
- **Workflow**: a YAML file in {{.github/workflows/}}.
- **Event** ({{on:}}): what starts it, such as {{push}}, {{pull_request}}, {{schedule}} (cron) or {{workflow_dispatch}} (manual button).
- **Job**: a group of steps that runs on one machine. Jobs run in parallel unless you set {{needs:}}.
- **Runner** ({{runs-on:}}): the machine, for example {{ubuntu-latest}}. You can also install a self-hosted runner on your own server.
- **Step**: one command ({{run:}}) or one reusable action ({{uses:}}).
- **Secrets**: encrypted values in Settings, Secrets and variables, Actions. Read them as {{secrets.NAME}}. They are hidden in logs.

## A typical pipeline
1. Push code, 2. checkout, 3. install dependencies, 4. run tests, 5. build a Docker image, 6. push the image to a registry, 7. deploy by SSH to the server (or let the server pull the new image).

## Deploying to your own server safely
Create a dedicated deploy user, with an SSH key used only for deploy, and restrict what it may run. Store the private key as a GitHub secret. Never give the CI user root.
`,
why: R`
Manual deploys depend on one person remembering the steps. A pipeline repeats the same steps every time, leaves a log, and lets you roll back by re-running an older commit.
`,
commands: R`
## A first workflow: .github/workflows/ci.yml
~~~ yaml
name: CI
on:
  push:
    branches: [main]
  pull_request:
  workflow_dispatch:          # adds a manual Run workflow button
jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4          # download the repo code into the runner
      - uses: actions/setup-node@v4        # install Node
        with:
          node-version: 20
      - run: npm ci                        # clean install from package-lock.json
      - run: npm test
~~~

## Build and push a Docker image
~~~ yaml
  image:
    needs: test                            # run only if test passed
    runs-on: ubuntu-latest
    permissions:
      contents: read
      packages: write
    steps:
      - uses: actions/checkout@v4
      - uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: github.actor
          password: secrets.GITHUB_TOKEN
      - uses: docker/build-push-action@v6
        with:
          push: true
          tags: ghcr.io/OWNER/APP:latest
~~~
TIP In a real file, write the expressions with the GitHub double curly brace syntax. Check the exact form in the GitHub Actions docs; this page avoids the symbols so it displays safely.

## Deploy over SSH (the idea)
~~~ bash
# the step runs these on the server through an SSH action or a plain ssh command
cd /docker/app
docker compose pull          # download the new image
docker compose up -d         # recreate only containers whose image changed
docker image prune -f        # remove old unused images
~~~

## Useful options
~~~ yaml
concurrency:                 # stop two deploys running at the same time
  group: deploy
  cancel-in-progress: false
on:
  schedule:
    - cron: '*/10 * * * *'   # every 10 minutes (UTC); scheduled runs stop after 60 days of repo inactivity
~~~
`,
labs: R`
## Lab (use a test repo, not production)
1. Add the {{ci.yml}} above to a small repo with a {{package.json}} test script, or use {{run: echo hello}}.
2. Push. Open the Actions tab and read the logs of each step.
3. Break the test on purpose, push, and watch it fail and show a red X. Fix and push again.
4. Add a repository secret and print its length in a step (never print the value). Observe that logs mask it.
5. Add {{workflow_dispatch}} and run it by hand from the Actions tab.
6. Stretch: build an image and push to ghcr.io, then pull it on a test VSI.
`,
mistakes: R`
- **Secrets in the YAML**: always use the Secrets store, never paste keys into workflow files in a public repo.
- **Workflow runs on a fork PR with secrets**: GitHub withholds secrets from fork PRs by design; do not work around it.
- **Mutable tags**: deploying {{:latest}} makes rollback hard. Tag images with the commit SHA too.
- **YAML indentation errors**: two spaces, no tabs. The Actions tab shows the line number.
- **First run fails before Pages or variables are set**: re-run after fixing settings (this happened with this project).
`,
assignment: R`
1. Write a workflow that lints a shell script with shellcheck on every push.
2. Add a manual deploy workflow to a practice VM using a deploy-only SSH key stored as a secret.
3. Explain in 5 lines how you would roll back a bad release.
`,
},
checks: ['See a green run in the Actions tab', 'Make a run fail and read the error in the log', 'Use a repository secret without printing it', 'Trigger a workflow manually with workflow_dispatch', 'Explain job, step, runner and event'],
interview: [
 ['CI vs CD?', 'CI builds and tests every change automatically. CD delivers a tested build to an environment automatically, or on approval.'],
 ['How do you keep secrets safe in a pipeline?', 'Store them in the platform secret store, give the least privilege, never echo them, rotate them, and do not expose them to fork pull requests.'],
 ['How do you roll back?', 'Redeploy the previous image tag or commit. This works only if images are tagged with immutable versions, not just latest.'],
 ['What is a self-hosted runner and the risk?', 'A runner you run on your own machine. Risk: code from a pull request can run on your network, so use it only for private repos you trust.'],
 ['What does needs: do?', 'It makes a job wait for another job to succeed, so you can order build, test and deploy.'],
],
quiz: [
 { q: 'Where do workflow files live?', o: ['.github/workflows/', '/etc/github', 'docs/', '.git/hooks'], a: 0, w: 'GitHub reads YAML files from .github/workflows/.' },
 { q: 'Which event adds a manual Run button?', o: ['push', 'schedule', 'workflow_dispatch', 'release'], a: 2, w: 'workflow_dispatch allows manual runs.' },
 { q: 'How should an SSH deploy key be stored?', o: ['In the YAML', 'In the README', 'As an encrypted repository secret', 'In the commit message'], a: 2, w: 'Secrets are encrypted and masked in logs.' },
 { q: 'What does needs: test do?', o: ['Runs the job first', 'Waits for the test job to succeed', 'Skips tests', 'Deletes the job'], a: 1, w: 'It sets job order.' },
],
},
{
id: 'docker', title: 'Docker: images, containers, networks, volumes and Compose', track: 'Docker and applications', days: [85, 86, 87, 88, 89, 90], time: '150 min', vtracks: ['docker'],
sections: {
intro: R`
## What you will learn
A container is a normal Linux process that is isolated (own file system view, own network, limited CPU and memory). An image is the read-only template a container starts from. Docker packages your Spring Boot app, its Java runtime and its settings so it runs the same everywhere.

## Why a sysadmin needs it
Your App server runs Spring Boot and Redis in Docker. You must know how to start, stop, update, read logs of, back up and secure containers, and how to stop Docker from filling the disk.
`,
concept: R`
## Core ideas
- **Image**: layers stacked read-only. {{Dockerfile}} builds one. Same layers are cached, so order the Dockerfile from rarely changing to often changing.
- **Container**: an image plus a thin writable layer. When you remove the container, that layer (and your data) is gone unless you used a **volume**.
- **Registry**: where images are stored (Docker Hub, ghcr.io, IBM Container Registry).
- **Network**: the default {{bridge}} gives each container a private IP. Containers on the same user-defined network reach each other by **name**.
- **Published ports** ({{-p 8080:80}}): host port 8080 forwards to container port 80.
- **Volumes**: named volumes (managed by Docker) or bind mounts (a host folder). Data you care about (MySQL, Redis) must be on a volume.
- **Compose**: one YAML file describing several containers, their networks and volumes.

## Security you must know
!! Docker publishes ports by adding its own iptables rules, which BYPASS firewalld. A container started with {{-p 6379:6379}} is open to the internet even if firewalld blocks 6379. Bind to localhost: {{-p 127.0.0.1:6379:6379}}. Put Redis and MySQL behind private networks only.
- Never run containers with {{--privileged}} or mount {{/var/run/docker.sock}} into an app container; either gives root on the host.
- Anyone in the {{docker}} group is effectively root. Keep that group tiny.
- Run apps as a non-root user inside the image ({{USER app}}).
`,
why: R`
Disk full from Docker logs and old images is one of the most common outages. Containers that restart in a loop, lost data after {{docker rm}}, and databases exposed to the internet are the other three.
`,
commands: R`
## Install and check (RHEL 9, practice VM)
~~~ bash
sudo dnf config-manager --add-repo https://download.docker.com/linux/rhel/docker-ce.repo
sudo dnf install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin
sudo systemctl enable --now docker
docker version              # client and server versions
docker info                 # storage driver, root dir, number of containers
~~~

## Images
~~~ bash
docker pull nginx:1.27            # download a specific tag
docker images                     # list local images
docker image ls --digests         # show immutable digests
docker rmi IMAGE                  # remove an image
docker image prune -a             # -a: remove ALL unused images (asks to confirm)
docker build -t myapp:1.0 .       # -t: name:tag; the dot is the build context
docker tag myapp:1.0 ghcr.io/me/myapp:1.0   # add a second name
docker push ghcr.io/me/myapp:1.0
~~~

## Run and manage containers
~~~ bash
docker run -d --name web -p 127.0.0.1:8080:80 nginx:1.27
#  -d  detached (background)
#  --name web  a readable name
#  -p host:container  publish a port (127.0.0.1 keeps it private)
docker run --rm -it alpine sh     # --rm: delete when it exits; -it: interactive terminal
docker run -d --restart unless-stopped --memory 512m --cpus 1 --name app myapp:1.0
#  --restart unless-stopped  come back after reboot, not after manual stop
#  --memory / --cpus  limits so one container cannot starve the host
docker ps                         # running containers
docker ps -a                      # -a: also stopped ones
docker stop web && docker start web
docker rm -f web                  # -f: stop and remove
docker exec -it web sh            # open a shell inside a running container
docker logs -f --tail 100 web     # -f: follow; --tail: last 100 lines
docker inspect web                # full JSON: IP, mounts, env, restart count
docker stats --no-stream          # CPU and memory per container, one snapshot
docker cp web:/etc/nginx/nginx.conf .   # copy a file out
~~~

## Volumes and networks
~~~ bash
docker volume create dbdata
docker run -d --name db -v dbdata:/var/lib/mysql -e MYSQL_ROOT_PASSWORD_FILE=/run/secrets/x mysql:8
docker volume ls
docker volume inspect dbdata       # shows the path on the host
docker network create backend      # user-defined network (name-based DNS)
docker run -d --network backend --name redis redis:7
docker network inspect backend
~~~
TIP On SELinux hosts add {{:Z}} to a bind mount ({{-v /data/app:/data:Z}}) so the container may read it.

## Dockerfile for a Spring Boot JAR
~~~ dockerfile
FROM eclipse-temurin:17-jre
WORKDIR /app
RUN useradd -r -u 1001 app
COPY target/app.jar app.jar
USER app
EXPOSE 8080
HEALTHCHECK --interval=30s --timeout=3s CMD curl -f http://localhost:8080/actuator/health || exit 1
ENTRYPOINT ["java","-jar","app.jar"]
~~~

## docker-compose.yml
~~~ yaml
services:
  app:
    image: ghcr.io/me/myapp:1.0
    restart: unless-stopped
    ports: ["127.0.0.1:8080:8080"]   # only Nginx on the host reaches it
    env_file: .env                   # keep .env out of Git
    depends_on:
      redis:
        condition: service_started
    networks: [backend]
  redis:
    image: redis:7
    command: ["redis-server", "--requirepass", "change-me-long-random"]
    volumes: [redisdata:/data]
    networks: [backend]              # no ports published at all
networks:
  backend: {}
volumes:
  redisdata: {}
~~~
~~~ bash
docker compose up -d           # create and start
docker compose ps
docker compose logs -f app
docker compose pull && docker compose up -d   # update
docker compose down            # stop and remove containers (volumes stay; -v would delete them!)
~~~

## Housekeeping: stop the disk filling
~~~ bash
docker system df               # what uses space
docker system prune            # remove stopped containers, unused networks, dangling images
cat /etc/docker/daemon.json    # set log rotation:
~~~
~~~ json
{ "log-driver": "json-file", "log-opts": { "max-size": "10m", "max-file": "3" } }
~~~
Restart Docker after changing daemon.json; it applies to NEW containers only.
`,
labs: R`
## Lab (test VSI or VM)
1. Run nginx on 127.0.0.1:8080, {{curl}} it, read {{docker logs}}, then {{docker rm -f}} it.
2. Prove data loss: run a container that writes a file, remove it, run again, the file is gone. Repeat with a named volume and see it persist.
3. Make a user-defined network, start redis and an alpine container, and {{ping redis}} by name.
4. Publish a port without 127.0.0.1 and scan it from another machine; then fix it.
5. Write the Dockerfile and compose file above for a tiny app. Set a memory limit and watch {{docker stats}}.
6. Set log rotation in daemon.json, restart Docker, recreate a container, and confirm with {{docker inspect}}.
`,
mistakes: R`
- **Data in the container layer**: {{docker rm}} deletes it. Use volumes and test the restore.
- **Published DB or Redis port**: reachable from the internet despite firewalld. Use internal networks or 127.0.0.1.
- **No log rotation**: one noisy container fills the disk. Set max-size.
- **:latest in production**: you cannot tell what is running. Pin a version.
- **Secrets in the image or in Git**: use env_file or secrets outside the repo.
- **docker compose down -v** deletes volumes. Read the flag before pressing Enter.
`,
assignment: R`
1. Containerise one small web app with a Dockerfile, run it behind Nginx on a practice VM.
2. Write a one-page runbook: start, stop, update, rollback, backup the volume, read logs.
3. List five things you would check if a container keeps restarting.
`,
},
checks: ['Run, stop and remove a container; read its logs', 'Prove a named volume keeps data', 'Reach another container by name on a user-defined network', 'Bind a port to 127.0.0.1 and verify from outside', 'Configure log rotation and confirm it'],
interview: [
 ['Container vs virtual machine?', 'A VM has its own kernel and virtual hardware. A container shares the host kernel and isolates a process with namespaces and cgroups, so it is lighter and starts faster but is less isolated.'],
 ['Image vs container?', 'An image is the read-only template. A container is a running (or stopped) instance of it with a writable layer.'],
 ['How do you keep database data when a container is removed?', 'Mount a named volume or bind mount at the data directory, and back it up and test restore.'],
 ['Why can a container be exposed even though firewalld blocks the port?', 'Docker adds its own iptables rules for published ports that run before firewalld. Bind to 127.0.0.1 or do not publish.'],
 ['A container restarts in a loop. What do you do?', 'docker ps for status, docker logs for the error, docker inspect for the exit code and restart count, check memory limits (OOM kill), env vars and volume permissions.'],
],
quiz: [
 { q: 'Which flag keeps a published port private to the host?', o: ['-p 8080:80', '-p 127.0.0.1:8080:80', '--private', '-P'], a: 1, w: 'Prefixing the host IP binds the port only to that address.' },
 { q: 'What happens to data in the container layer on docker rm?', o: ['It is kept', 'It is deleted', 'Moved to /tmp', 'Encrypted'], a: 1, w: 'Only volumes and bind mounts persist.' },
 { q: 'Which setting stops container logs filling the disk?', o: ['--rm', 'log-opts max-size and max-file', 'docker prune -a only', 'EXPOSE'], a: 1, w: 'json-file log rotation limits log size.' },
 { q: 'Containers on the same user-defined network reach each other by:', o: ['MAC address only', 'container name', 'host port', 'image ID'], a: 1, w: 'User-defined networks give built-in DNS by name.' },
],
},
{
id: 'nginx-ssl', title: 'Nginx, reverse proxy, SSL with Certbot and DNS', track: 'Nginx, SSL and DNS', days: [70, 71, 72, 73, 74, 75, 76, 77, 78, 79, 80, 81, 82, 83, 84], time: '150 min', vtracks: ['nginx', 'network'],
sections: {
intro: R`
## What you will learn
Nginx is your Web server. It serves static files, forwards requests to your Spring Boot app (reverse proxy), handles HTTPS and many domains on one IP. Certbot gets free Let's Encrypt certificates. DNS points each domain name to the right IP.

## Request path in your design
Browser, then DNS (name to IP), then Floating IP on the Web VSI, then Nginx (TLS ends here), then private IP of the App VSI, then Spring Boot, then MySQL on the DB VSI.
`,
concept: R`
## Nginx structure
- {{/etc/nginx/nginx.conf}} is the main file and includes {{/etc/nginx/conf.d/*.conf}}. Use one file per site.
- **server block**: one site. {{listen}}, {{server_name}} choose which block answers (matched by the Host header; the first or {{default_server}} answers unknown names).
- **location block**: matches the URL path. Longest prefix wins, unless a {{=}} exact or {{~}} regex rule matches.
- **upstream**: a named group of backends for {{proxy_pass}}.

## TLS in simple words
The server presents a **certificate** (public key plus name, signed by a CA). The browser checks the chain, the name (SAN) and the expiry, then both sides agree on keys. Let's Encrypt certificates last 90 days, so renewal must be automatic.
- **HTTP-01** proves you control a name by serving a file on port 80. Port 80 must be open to the internet.
- **DNS-01** adds a TXT record; needed for wildcards ({{*.example.com}}).

## DNS records
A (name to IPv4), AAAA (IPv6), CNAME (alias to another name), MX (mail), TXT (SPF, DKIM, verification), NS (who is authoritative), PTR (reverse). **TTL** is how long resolvers cache. Lower the TTL days BEFORE a migration so cutover is fast.
`,
why: R`
Most real outages here are 502/504 (backend down or slow), expired certificates, wrong server_name, and DNS cached with an old IP. You will debug these weekly.
`,
commands: R`
## Install and basics
~~~ bash
sudo dnf install -y nginx
sudo systemctl enable --now nginx
sudo nginx -t                   # -t: test the config. ALWAYS run before reload
sudo nginx -T | less            # -T: test and print the full effective config
sudo systemctl reload nginx     # apply config without dropping connections
sudo firewall-cmd --permanent --add-service={http,https} && sudo firewall-cmd --reload
sudo setsebool -P httpd_can_network_connect 1   # SELinux: allow Nginx to proxy to the app
~~~

## Site with reverse proxy: /etc/nginx/conf.d/app.conf
~~~ nginx
upstream springapp {
    server 10.10.2.5:8080 max_fails=3 fail_timeout=10s;   # private IP of the App VSI
    keepalive 16;
}
server {
    listen 80;
    server_name app.example.com;
    location /.well-known/acme-challenge/ { root /var/www/certbot; }   # for HTTP-01
    location / { return 301 https://$host$request_uri; }
}
server {
    listen 443 ssl;
    http2 on;
    server_name app.example.com;
    ssl_certificate     /etc/letsencrypt/live/app.example.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/app.example.com/privkey.pem;
    ssl_protocols TLSv1.2 TLSv1.3;
    client_max_body_size 20m;
    add_header Strict-Transport-Security "max-age=31536000" always;
    location / {
        proxy_pass http://springapp;
        proxy_http_version 1.1;
        proxy_set_header Host              $host;
        proxy_set_header X-Real-IP         $remote_addr;
        proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_connect_timeout 5s;
        proxy_read_timeout 60s;
    }
}
~~~

## Certbot
~~~ bash
sudo dnf install -y epel-release && sudo dnf install -y certbot python3-certbot-nginx
sudo certbot --nginx -d app.example.com           # get a cert and edit the Nginx config
sudo certbot certonly --webroot -w /var/www/certbot -d app.example.com   # cert only; you edit Nginx
sudo certbot certificates                          # list certs and expiry dates
sudo certbot renew --dry-run                       # test renewal WITHOUT changing anything
sudo systemctl list-timers | grep certbot          # renewal timer (or cron)
~~~
Add a deploy hook so Nginx reloads after renewal: {{--deploy-hook "systemctl reload nginx"}}.

## Debug
~~~ bash
sudo tail -f /var/log/nginx/error.log /var/log/nginx/access.log
curl -I https://app.example.com                    # -I: headers only
curl -v --resolve app.example.com:443:WEB_IP https://app.example.com   # test one server before DNS changes
openssl s_client -connect app.example.com:443 -servername app.example.com </dev/null 2>/dev/null | openssl x509 -noout -dates -subject
dig app.example.com A +short                       # what the resolver says
dig @8.8.8.8 app.example.com A                     # ask a specific resolver
dig example.com NS +short                          # who is authoritative
ss -tlnp | grep -E ':80|:443'                      # is Nginx listening?
~~~

## Reading error codes
- **502 Bad Gateway**: Nginx could not reach the app. Is it running? Right IP and port? SELinux boolean? Firewall on the App VSI?
- **504 Gateway Timeout**: the app is too slow. Check app logs, DB, and proxy_read_timeout.
- **413**: body bigger than client_max_body_size.
- **403**: permissions or SELinux label on the files ({{restorecon -Rv /usr/share/nginx/html}}).
- **499**: the client gave up and closed the connection (often because of slowness).
`,
labs: R`
## Lab (practice VSI with a real test domain or a hosts-file entry)
1. Install Nginx, open the firewall, see the default page from outside.
2. Run any app on port 8080 (a Docker container), create the proxy config, {{nginx -t}}, reload, browse.
3. Stop the app. Observe 502 in the browser and the line in error.log. Start it again.
4. Get a certificate with Certbot for a test hostname. Run {{certbot renew --dry-run}}.
5. Add a second domain as a new server block. Use {{curl --resolve}} to test it before DNS exists.
6. Lower a TTL, change an A record, and watch propagation with {{dig @8.8.8.8}}.
`,
mistakes: R`
- **Reloading without nginx -t**: a typo takes every site down.
- **Port 80 blocked by the security group**: HTTP-01 renewal silently fails, certificate expires in 90 days.
- **Missing X-Forwarded-Proto**: the app thinks it is on HTTP and redirects in a loop.
- **Wrong server_name** so the default site answers the wrong domain.
- **High TTL at cutover**: some users hit the old server for hours. Lower TTL first.
- **Editing the cert paths by hand**: use the live/ symlinks so renewals keep working.
`,
assignment: R`
1. Draw your 3-tier path and mark where TLS ends.
2. Write the exact steps and rollback for moving ONE domain to the new VPC Web server, with TTL timing.
3. List five commands you run when a user says the site shows a certificate warning.
`,
},
checks: ['Pass nginx -t and reload', 'Show a 502 and fix it from the log', 'Get a certificate and pass certbot renew --dry-run', 'Test a site with curl --resolve before DNS', 'Explain TTL and why you lower it before cutover'],
interview: [
 ['Forward proxy vs reverse proxy?', 'A forward proxy hides clients. A reverse proxy sits in front of servers, hides them and adds TLS, caching and load balancing.'],
 ['502 vs 504?', '502: the upstream refused or returned an invalid answer. 504: the upstream did not answer in time.'],
 ['How does Let\'s Encrypt verify a domain?', 'HTTP-01 serves a token on port 80; DNS-01 creates a TXT record (needed for wildcards).'],
 ['A certificate expired. What do you check?', 'certbot certificates, renewal timer or cron, port 80 reachability, certbot logs in /var/log/letsencrypt, and permissions; then renew and reload.'],
 ['How do you migrate a domain with minimal downtime?', 'Lower TTL in advance, build and test the new server with curl --resolve, issue the certificate, switch DNS, keep the old server for rollback until the old TTL passes.'],
],
quiz: [
 { q: 'Which command tests Nginx config safely?', o: ['nginx -s stop', 'nginx -t', 'nginx -v', 'systemctl kill nginx'], a: 1, w: 'nginx -t checks syntax without applying.' },
 { q: 'A wildcard certificate needs which challenge?', o: ['HTTP-01', 'DNS-01', 'None', 'TLS-ALPN only on port 22'], a: 1, w: 'Wildcards require DNS-01.' },
 { q: 'Nginx shows 502 right after you start a new app. First check?', o: ['Clear browser cache', 'Is the app listening and reachable from Nginx (ss, curl, SELinux, firewall)?', 'Reinstall Nginx', 'Change TTL'], a: 1, w: '502 means Nginx could not get a valid answer from the backend.' },
 { q: 'Why lower DNS TTL before a migration?', o: ['Saves money', 'So resolvers drop the old IP quickly after the change', 'Required by Nginx', 'Improves SSL'], a: 1, w: 'A short TTL shortens the time clients keep the old IP.' },
],
},
];
