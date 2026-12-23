/*
 * All page copy lives here so the template is easy to edit without touching
 * the markup. Loaded from Martin's GitHub README (martasskv5/martasskv5).
 */

export const profile = {
    name: 'Martin Michalec',
    initials: 'MM',
    meta: {
        title: 'Martin Michalec · Platform engineering & full-stack',
        description:
            'SOČ and platform engineering: automated Debian Proxmox LXC provisioning, Angie reverse proxying, NetBird mesh networking, Authentik/AD integration and the web apps on top.',
    },
    links: {
        email: 'mailto:martin@michalec.it',
        github: 'https://github.com/martasskv5',
        site: 'https://michalec.it',
        studenthost: 'https://soc.michalec.it',
    },
};

export const nav = [
    { href: '#about', label: 'About' },
    { href: '#work', label: 'Work' },
    { href: '#stack', label: 'Stack' },
    { href: '#contact', label: 'Contact' },
] as const;

export const hero = {
    kicker: 'SPŠIT // Kysucké Nové Mesto, Slovakia',
    name: 'Martin Michalec',
    subtitle: 'Platform engineering & full-stack development',
    lead: 'I build StudentHost: automated Debian Proxmox LXC provisioning, Angie reverse proxying, NetBird mesh networking and Authentik/AD integration.',
    primary: 'See the work',
    secondary: 'GitHub',
};

export const about = {
    title: 'From the hypervisor to the interface.',
    before: "I'm a student at ",
    highlight: 'SPŠIT Kysucké Nové Mesto',
    after: ', working on platforms that need to be rebuilt, explained and handed over.',
    second: 'My main project is StudentHost, a self-service hosting platform for student projects. I work across the whole path: Proxmox and Debian containers, Angie and NetBird in front, Authentik and AD for access, and the Angular and ASP.NET Core apps on top.',
    factsTitle: 'Details',
    facts: [
        { term: 'Base', value: 'Kysucké Nové Mesto, Slovakia' },
        { term: 'School', value: 'SPŠIT · information technologies' },
        { term: 'Currently', value: 'StudentHost · SOČ project', strong: true },
        { term: 'GitHub', value: 'github.com/martasskv5' },
    ],
};

export type FocusCard = {
    key: string;
    meta: string;
    title: string;
    text: string;
    points?: { label: string; text: string }[];
    tags: string[];
    highlight?: boolean;
    href?: string;
    linkLabel?: string;
};

export const focus: { title: string; cards: FocusCard[] } = {
    title: 'Current focus',
    cards: [
        {
            key: 'studenthost',
            meta: 'SOČ & platform engineering',
            title: 'StudentHost',
            text: 'Automated Debian Proxmox LXC provisioning, Angie reverse proxying, NetBird mesh networking and Authentik/AD integration. A self-service platform for student projects, from the hypervisor to the admin UI.',
            points: [
                { label: 'Provisioning', text: 'Automated Debian LXC containers on Proxmox VE' },
                { label: 'Network & access', text: 'Angie reverse proxy, NetBird mesh, Authentik / AD' },
                { label: 'Application', text: 'ASP.NET Core API and Angular admin UI' },
            ],
            tags: ['Proxmox VE', 'Debian', 'Angie', 'NetBird', 'Authentik', 'ASP.NET Core', 'Angular'],
            highlight: true,
            href: 'https://soc.michalec.it',
            linkLabel: 'soc.michalec.it',
        },
        {
            key: 'lab',
            meta: 'Desktop & lab',
            title: 'CachyOS + Proxmox VE',
            text: 'CachyOS with Hyprland and niri for daily work. A Proxmox VE lab with OPNsense, GitLab CI and Infisical for testing deployments end to end.',
            tags: ['CachyOS', 'Hyprland', 'niri', 'Proxmox VE', 'OPNsense', 'GitLab CI', 'Infisical'],
        },
        {
            key: 'stack',
            meta: 'Application stack',
            title: 'C# to TypeScript',
            text: 'C# / ASP.NET Core (.NET 10), Angular and TypeScript on the application side; PostgreSQL, Python and Docker around it.',
            tags: ['C#', 'ASP.NET Core', '.NET 10', 'Angular', 'TypeScript', 'PostgreSQL', 'Python', 'Docker'],
        },
    ],
};

export type WorkItem = {
    title: string;
    meta: string;
    source: string;
    href: string;
    linkLabel: string;
    text: string;
    tags: string[];
};

export const work: { title: string; items: WorkItem[] } = {
    title: 'Selected work',
    items: [
        {
            title: 'StudentHost',
            meta: 'SOČ · platform engineering',
            source: 'soc.michalec.it',
            href: 'https://soc.michalec.it',
            linkLabel: 'Open StudentHost',
            text: 'Automated Debian Proxmox LXC provisioning, Angie reverse proxying, NetBird mesh networking and Authentik/AD integration behind a self-service platform for student projects.',
            tags: ['Proxmox VE', 'Debian', 'Angie', 'NetBird', 'Authentik', 'ASP.NET Core', 'Angular'],
        },
        {
            title: 'homelab',
            meta: 'GitHub · homelab',
            source: 'github.com/martasskv5/homelab',
            href: 'https://github.com/martasskv5/homelab',
            linkLabel: 'Open homelab on GitHub',
            text: 'Docker Compose stacks for my self-hosted lab: Authentik, NetBird, a Traefik internal reverse proxy with step-ca, NetBox, phpIPAM, Prometheus and Grafana monitoring, Portainer, a local registry and Uptime Kuma.',
            tags: ['Docker Compose', 'Traefik', 'step-ca', 'Authentik', 'NetBird', 'NetBox', 'Prometheus'],
        },
        {
            title: 'dotFiles',
            meta: 'GitHub · dotfiles',
            source: 'github.com/martasskv5/dotFiles',
            href: 'https://github.com/martasskv5/dotFiles',
            linkLabel: 'Open dotFiles on GitHub',
            text: 'Per-host dotfiles and shared configs for pc995-btw and nb995-btw, linked into place by link.sh: niri, Waybar, rofi, kitty, wallust theming, Noctalia, zsh, Neovim and systemd user units.',
            tags: ['Shell', 'niri', 'Waybar', 'rofi', 'wallust', 'Noctalia', 'CachyOS'],
        },
        {
            title: 'kb',
            meta: 'GitHub · tooling',
            source: 'github.com/martasskv5/kb',
            href: 'https://github.com/martasskv5/kb',
            linkLabel: 'Open kb on GitHub',
            text: 'A personal knowledge base for AI chats: a browser userscript saves web chats into an Obsidian vault, while a local Python server lets those chats run sandboxed file and shell tools.',
            tags: ['Python', 'FastAPI', 'Userscript', 'Obsidian', 'uv'],
        },
    ],
};

export const stack = {
    title: 'Toolkit',
    groups: [
        {
            group: 'Applications',
            items: ['C#', 'ASP.NET Core', '.NET 10', 'Angular', 'TypeScript', 'PostgreSQL'],
        },
        {
            group: 'Platform',
            items: ['Debian', 'Proxmox VE', 'Docker', 'Angie', 'NetBird', 'Authentik', 'Active Directory'],
        },
        {
            group: 'Lab & tooling',
            items: ['CachyOS', 'Hyprland', 'niri', 'OPNsense', 'GitLab CI', 'Infisical'],
        },
        {
            group: 'Also using',
            items: ['Python', 'SQL', 'Bash'],
        },
    ],
};

export const telemetry = {
    title: 'GitHub telemetry',
    label: 'sys.telemetry // martasskv5',
    note: 'A snapshot from the GitHub README, generated by the dither script. See the live numbers on GitHub.',
    cta: 'Open GitHub profile',
    stats: [
        { label: 'Stars owned', value: '5', color: 'ink' },
        { label: 'Commits (1Y)', value: '404', color: 'ink' },
        { label: 'Pull requests (1Y)', value: '9', color: 'orange' },
        { label: 'Issues (1Y)', value: '1', color: 'ink' },
        { label: 'Current streak', value: '1D', color: 'ink', hint: 'Best 9D' },
    ],
};

export const contact = {
    title: 'Have a project, or a stack to untangle?',
    text: 'Send a short note. I usually reply within a couple of days.',
    primary: 'martin@michalec.it',
    secondary: 'michalec.it',
};

export const footer = {
    credit: '© 2026 Martin Michalec',
};
