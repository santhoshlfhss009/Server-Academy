// Real YouTube links (found by search). Titles are as shown on YouTube; check each before relying on it.
const v = (id) => 'https://www.youtube.com/watch?v=' + id;
const pl = (id) => 'https://www.youtube.com/playlist?list=' + id;
const s = (q) => 'https://www.youtube.com/results?search_query=' + encodeURIComponent(q);

export const VIDEOS = {
  linux: [
    ['Linux Full Course for Beginners (5+ hours, 14 chapters)', v('RY5JxooCMs0')],
    ['Linux Full Course for Beginners (system administration)', v('dvA9gh5dCwU')],
    ['Linux Full Course: from zero to Linux administrator', v('tKjgan3sVe4')],
    ['freeCodeCamp: Linux operating system crash course (playlist)', pl('PLHbN2j-imEXa7fiBlASvpQRSpWclPg1DH')],
  ],
  rhel: [
    ['RH124 Red Hat System Administration I, complete training (RHEL 9)', v('eGbNXqPdUa4')],
    ['RH134 Red Hat System Administration II, complete training (RHEL 9)', v('ylFIwclHjH8')],
    ['Complete RHCSA Red Hat 9 course in English (playlist)', pl('PLSmS-I5M5Lz58i-hsH0rSnX3280k2ct-T')],
    ['RHCSA RH124 and RH134 lab solutions (playlist)', pl('PLyyE3H4Ckx82h0NtzU3tu2ws-EU6v5eBL')],
  ],
  bash: [
    ['The Complete Bash Scripting Course (playlist, 62 videos)', pl('PL-my9REMIFtGgiQAXqKPJ5UrLdSkxcLBT')],
    ['Bash scripting in 1 hour (TechWorld with Nana)', v('PNhq_4d-5ek')],
    ['Bash scripting tutorial: full course', v('mSQM8Xo78Wc')],
  ],
  storage: [
    ['LVM: create PV, VG, LV and mount (timestamped)', 'https://m.youtube.com/watch?v=27UtC2EDlI8'],
    ['Increasing the size of logical volumes', 'https://m.youtube.com/watch?v=YIitsvc-hvE'],
    ['Expanding the filesystem after resizing an LV (ext4 and XFS)', 'https://m.youtube.com/watch?v=E6EdQHcFZMI'],
    ['LVM: expand a logical volume with lvextend', v('B-avC-QSIro')],
  ],
  network: [
    ['Networking and subnetting full course for beginners', v('EUjiq04L75A')],
    ['IP subnetting: zero to guru (4+ hours)', v('KiceJJrkq7s')],
    ['Computer networking full course (playlist)', pl('PLWkguCWKqN9MdQXjSM5DE17NU7_RQA_MH')],
    ['What is CIDR (with VPC and subnet example)', 'https://m.youtube.com/watch?v=KiWXRL-2TnY'],
  ],
  ibm: [
    ['Create a virtual server for VPC in IBM Cloud', v('ipK2Ek3tXpY')],
    ['Set up a bastion host (jump server) on IBM Cloud VPC', v('Y36rdOZRV_M')],
    ['IBM Cloud: create an SSH key', v('ssDzzVsVCjQ')],
    ['IBM Cloud: VPC autoscaling lab', v('0feslXcDzSE')],
    ['Passwordless login for an IBM Cloud VSI', v('XGJ00659iss')],
  ],
  nginx: [
    ['NGINX HTTPS tutorial: free SSL with Let\'s Encrypt', v('jQzEWuNTwHE')],
    ['Nginx reverse proxy with Let\'s Encrypt', v('4D1eoCfRCJs')],
    ['TechWorld with Nana: full NGINX tutorial (search)', s('TechWorld with Nana Full NGINX Tutorial')],
  ],
  docker: [
    ['Docker tutorial for beginners (TechWorld with Nana)', 'https://m.youtube.com/watch?v=pg19Z8LL06w'],
    ['Ultimate Docker Compose tutorial (playlist)', pl('PLpm99KpnMKpY_TlyFbQPaG6RSnGGDEKbR')],
    ['Docker volumes demo (TechWorld with Nana)', v('qLLpb0wy3GI')],
    ['Debugging containers with docker exec and docker logs', 'https://m.youtube.com/watch?v=tLK9nNFHWH8'],
  ],
  mysql: [
    ['Back up and restore MySQL/MariaDB with mysqldump', v('BsKXzm6qbcM')],
    ['MySQL backup and restoration, with binary logs', v('-yuQDNdyoNE')],
    ['Restore a single table from a full mysqldump', v('EwNt0CFBRMA')],
    ['MySQL replication and GTID (search)', s('MySQL GTID replication tutorial')],
    ['ClickHouse MergeTree basics (search)', s('ClickHouse MergeTree tutorial')],
  ],
  git: [
    ['Git and GitHub crash course for beginners [2026]', v('mAFoROnOfHs')],
    ['Git and GitHub crash course 2025', v('vA5TTz6BXhY')],
    ['Git and GitHub course for beginners (about 3 hours)', v('h1fU01_eE_Q')],
    ['Git and GitHub for beginners (DevOps focus)', v('Dtro9tUIOjk')],
  ],
  cicd: [
    ['GitHub Actions tutorial: basic concepts and CI/CD with Docker (TechWorld with Nana)', v('R8_veQiYBjI')],
    ['GitHub Actions tutorial for beginners', v('0PbxpIao_EU')],
    ['CI/CD full course (2 hours): GitHub Actions, Docker, Kubernetes', v('hbeLqL6sjKA')],
    ['GitHub Actions: the full course (playlist)', pl('PLArH6NjfKsUhvGHrpag7SuPumMzQRhUKY')],
  ],
  k8s: [
    ['Kubernetes crash course for absolute beginners (TechWorld with Nana)', 'https://m.youtube.com/watch?v=s_o8dwzRlu4'],
    ['Complete Kubernetes tutorial, beginner to advanced (playlist)', pl('PLy7NrYWoggjziYQIDorlXjTvvwweTYoNC')],
    ['Kubernetes administrator (CKA) course (TechWorld with Nana)', 'https://m.youtube.com/watch?v=pDrjQWo3CxI'],
  ],
  terraform: [
    ['Terraform tutorial full course for beginners (2026)', v('Bzccj0jjRBM')],
    ['Terraform tutorial for beginners (about 1 hour)', v('HbG3zVBVYvM')],
    ['Terraform complete course: init, plan, apply, modules', v('hrwZ-iND3bs')],
    ['Terraform with IBM Cloud (search)', s('Terraform IBM Cloud VPC tutorial')],
  ],

  java: [
    ['Java Programming for Beginners, full course (Java 17)', v('A74TOX803D0')],
    ['Java full course for free (beginner)', v('xTtL8E4LzTQ')],
    ['Java full course in 2 hours: core Java one-shot', v('vrJ1MrWXbSs')],
    ['Java complete basics to advanced with 100+ challenges (playlist)', pl('PL78RhpUUKSweClRi_l05UgfE3053-zkRf')],
  ],
  spring: [
    ['Spring Boot 3 REST API tutorial: JPA/Hibernate, MySQL, Postman', v('yybOzbOLegE')],
    ['Spring Boot and Spring Data JPA: complete course', v('5rNk7m_zlAg')],
    ['Spring Boot REST API project course (Spring Boot 3, Java 17+)', v('vpf4LB54rVw')],
    ['Spring Boot REST API masterclass, 8 hours (Tamil)', v('O27OzPWME1Y')],
    ['Spring Boot AWS deployment: full course', v('D1yOALZcMHs')],
  ],
  aws: [
    ['AWS Certified Cloud Practitioner (CLF-C02) full course (freeCodeCamp, ExamPro)', 'https://m.youtube.com/watch?v=NhDYbskXRgc'],
    ['AWS Certified Cloud Practitioner (CLF-C02) full course 2025 (playlist)', pl('PLfO_ZpsYCl0V7D6CYlSL99GZhuNYIwWqe')],
    ['AWS Solutions Architect Associate SAA-C03 full course, 6.5 hours', v('YDxTIgENyjw')],
    ['AWS Solutions Architect Associate (SAA-C03): full course to pass', v('c3Cn4xYfxJY')],
    ['SAA-C03 full course 2026 (23 lessons in one video)', v('Hzf9OMydeig')],
    ['SAA-C03 full crash course with practice questions (playlist)', pl('PLAkmEquH84DtrYYFtQZnUZcMb7NSO5YOX')],
    ['AWS DevOps Engineer Professional DOP-C02 (search)', s('AWS Certified DevOps Engineer Professional DOP-C02 course')],
  ],
  monitoring: [
    ['Grafana tutorial for beginners (with Prometheus)', v('vf5MJLoXUG0')],
    ['Prometheus and Grafana setup with Docker Compose', v('kAVBNgsrtik')],
    ['Monitor CPU, memory, disk and network with Prometheus and Grafana', v('R4mvVRl-cOo')],
    ['Monitoring a Spring Boot microservice with Prometheus and Grafana', 'https://m.youtube.com/watch?v=6uc3zHywWIw'],
  ],
  ansible: [
    ['Ansible playbook tutorial for beginners', v('E_WnI9EGFOo')],
    ['Ansible crash course: playbooks, variables, Vault, tags', v('dMYTzRweUPU')],
    ['Ansible beginner tutorials (playlist)', pl('PLhW3qG5bs-L_Mjj22rz9e44LI-CUnN2vu')],
  ],
  jenkins: [
    ['Jenkins tutorial for beginners (playlist, Docker + multibranch pipeline)', pl('PLy7NrYWoggjw_LIiDK1LXdNN82uYuuuiC')],
    ['Jenkins tutorial for beginners', v('ecTqBWP4k88')],
    ['Your first Jenkins pipeline: hands-on', 'https://m.youtube.com/watch?v=ojjaZNNBSDE'],
  ],

  incident: [
    ['Incident postmortems: creating a blameless SRE culture', v('Wv4loyVa048')],
    ['Incident management in SRE explained (Google SRE book)', v('NUmOZ3nnS7I')],
    ['How to run a post-mortem meeting, step by step', v('9JYVOUKNQ3A')],
    ['Postmortem culture at Google', v('qgHWzQ2zcqQ')],
    ['How do you run a blameless incident postmortem? (SysAdmin Weekly)', v('TavjUPSaGVo')],
    ['SRE fundamentals tutorial in 60 minutes', 'https://youtube.com/watch?v=Xi7Gc5ehwpA'],
  ],
  star: [
    ['STAR method interview questions and answers', v('sduvSv-yFFQ')],
    ['STAR interview questions and answers (team, pressure, disagreement)', v('EqFZZGiI0TA')],
    ['STAR method interview questions with examples', v('XmyAUy4u4s8')],
    ['Software engineer behavioural interview questions (STAR answers)', v('ktUHzfvCNs8')],
    ['Behavioural interview questions for FAANG software engineers', v('-jmqqgf1P84')],
  ],
  interview: [
    ['DevOps scenario-based interview questions and answers (TechWorld with Nana)', v('-v5Ay-Pp-sE')],
    ['DevOps interview questions 2026: pipeline failures, Docker, Kubernetes, Jenkins', v('n4A8h4I4rFg')],
    ['DevOps Interview Cloud channel: scenario-based questions', 'https://www.youtube.com/@DevOpsInterviewCloud'],
    ['DevOps scenario-based questions and answers', v('lFKmR2Y1Zl4')],
  ],
  security: [
    ['Linux hardening and SSH security (search)', s('RHEL 9 hardening SSH fail2ban SELinux')],
    ['Incident response on a Linux server (search)', s('Linux server hacked incident response investigation')],
  ],
};

// Roadmap phase -> video tracks shown on a day's page
export const PHASE_TRACKS = {
  1: ['linux', 'rhel'],
  2: ['rhel', 'linux'],
  3: ['network', 'storage', 'rhel'],
  4: ['rhel', 'bash'],
  5: ['ibm', 'network'],
  6: ['nginx', 'network'],
  7: ['docker', 'mysql'],
  8: ['git', 'cicd', 'k8s', 'terraform', 'monitoring', 'ansible'],
};

// More specific mapping for individual days
export function tracksForDay(day, phase) {
  if (day >= 112 && day <= 114) return ['git', 'cicd'];
  if (day >= 115 && day <= 117) return ['k8s', 'docker'];
  if (day >= 118 && day <= 119) return ['terraform', 'ibm'];
  if (day >= 40 && day <= 44) return ['storage', 'rhel'];
  if (day >= 50 && day <= 54) return ['bash', 'linux'];
  if (day >= 37 && day <= 39) return ['rhel', 'security'];
  if (day === 48 || day === 49) return ['security', 'rhel'];
  if (day >= 93 && day <= 99) return ['mysql', 'docker'];
  return PHASE_TRACKS[phase] || ['linux'];
}
