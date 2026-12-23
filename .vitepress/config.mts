import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitepress'
import tailwindcss from '@tailwindcss/vite'
import checker from 'vite-plugin-checker'

// https://vitepress.dev/reference/site-config
export default defineConfig({
  srcDir: 'src',
  // relative to `srcDir`, let's point it back to public
  vite: {
    plugins: [
      tailwindcss(),
      checker({
        vueTsc: true,
      }),
    ],
    resolve: {
      alias: {
        '@': fileURLToPath(new URL('./theme', import.meta.url)),
      },
    },
    publicDir: '../public',
  },
  locales: {
    en: {
      label: 'English',
      lang: 'en',
      title: 'g0v0!',
      description: 'Free and Open Rhythm Experience!',
      themeConfig: {
        nav: [
          { text: 'g0v0-server', link: '/en/lazer/' },
          { text: 'g0v0!', link: '/en/g0v0/' },
          { text: 'Config Generator', link: '/en/lazer/deploy/config-generator' },
          { text: 'Config Converter', link: '/en/lazer/deploy/config-converter' },
          {
            text: 'LazerAuthlibInjector',
            link: 'https://github.com/MingxuanGame/LazerAuthlibInjection',
          },
        ],
        sidebar: {
          '/en/lazer/': [
            { text: 'Overview', link: '/en/lazer/' },
            {
              text: 'Deployment',
              items: [
                {
                  text: 'Deploy with Docker',
                  link: '/en/lazer/deploy/deploy-with-docker',
                },
                {
                  text: 'Customize Your Server',
                  link: '/en/lazer/deploy/customize-server',
                },
                {
                  text: 'External Content Services',
                  link: '/en/lazer/deploy/external-content',
                },
                { text: 'Manage Plugins', link: '/en/lazer/deploy/manage-plugins' },
                {
                  text: 'Deploying the Frontend',
                  link: '/en/lazer/deploy/frontend',
                },
                {
                  text: 'Migrating from Spectator Server',
                  link: '/en/lazer/deploy/migrate-from-spectator-server',
                },
              ],
            },
            {
              text: 'Maintenance',
              items: [
                {
                  text: 'Add Daily Challenge',
                  link: '/en/lazer/maintenance/add-daily-challenge',
                },
                {
                  text: 'Data Recalculation',
                  link: '/en/lazer/maintenance/recalculate',
                },
              ],
            },
            {
              text: 'Development',
              items: [
                {
                  text: 'Core Development',
                  items: [
                    { text: 'Overview', link: '/en/lazer/development/core/' },
                    {
                      text: 'Development Environment and Commands',
                      link: '/en/lazer/development/core/setup',
                    },
                    {
                      text: 'Project Structure and Lifecycle',
                      link: '/en/lazer/development/core/architecture',
                    },
                    {
                      text: 'Routers, APIs, and Authentication',
                      link: '/en/lazer/development/core/routers',
                    },
                    {
                      text: 'Database, Models, and Migrations',
                      link: '/en/lazer/development/core/database',
                    },
                    {
                      text: 'Services, Tasks, Logging, and Error Handling',
                      link: '/en/lazer/development/core/services-tasks',
                    },
                    {
                      text: 'Code Quality, PRs, and Performance',
                      link: '/en/lazer/development/core/quality',
                    },
                  ],
                  link: '/en/lazer/development/core/',
                },
                {
                  text: 'Plugin Development',
                  items: [
                    {
                      text: 'Create and Load Plugins',
                      link: '/en/lazer/development/plugin/create-and-load-plugin',
                    },
                    { text: 'Register API', link: '/en/lazer/development/plugin/api-router' },
                    {
                      text: 'Define Database Models',
                      link: '/en/lazer/development/plugin/define-database-model',
                    },
                    {
                      text: 'Event Listening',
                      link: '/en/lazer/development/plugin/event-listener',
                    },
                    { text: 'Dependency Injection', link: '/en/lazer/development/plugin/di' },
                  ],
                  link: '/en/lazer/development/plugin/',
                },
              ],
            },
            {
              text: 'Reference',
              items: [
                { text: 'Configurations', link: '/en/lazer/reference/configurations' },
                {
                  text: 'v2 Configurations',
                  link: '/en/lazer/reference/v2-configurations',
                },
                { text: 'Built-in Events', link: '/en/lazer/reference/builtin-event' },
                { text: 'Built-in Dependency Injection', link: '/en/lazer/reference/builtin-di' },
              ],
            },
          ],
          '/en/g0v0/': [
            { text: 'Overview', link: '/en/g0v0/' },
            {
              text: 'Differences from upstream',
              link: '/en/g0v0/difference',
            },
            {
              text: 'Connect from the Client',
              link: '/en/g0v0/login-from-client',
            },
          ],
        },
        editLink: {
          text: 'Edit this page on GitHub',
        },
      },
    },
    root: {
      label: '简体中文',
      lang: 'zh-CN',
      title: '咕哦！',
      description: '开放自由的节奏体验',
      themeConfig: {
        nav: [
          { text: 'g0v0-server', link: '/lazer/' },
          { text: 'g0v0!', link: '/g0v0/' },
          { text: '配置生成器', link: '/lazer/deploy/config-generator' },
          { text: '配置转换', link: '/lazer/deploy/config-converter' },
          {
            text: 'LazerAuthlibInjector',
            link: 'https://github.com/MingxuanGame/LazerAuthlibInjection',
          },
        ],
        sidebar: {
          '/lazer/': [
            { text: '概览', link: '/lazer/' },
            {
              text: '部署',
              items: [
                {
                  text: '使用 Docker 部署项目',
                  link: '/lazer/deploy/deploy-with-docker',
                },
                {
                  text: '自定义你的服务器',
                  link: '/lazer/deploy/customize-server',
                },
                {
                  text: '外部内容服务',
                  link: '/lazer/deploy/external-content',
                },
                { text: '管理插件', link: '/lazer/deploy/manage-plugins' },
                {
                  text: '部署前端',
                  link: '/lazer/deploy/frontend',
                },
                {
                  text: '从 Spectator server 迁移',
                  link: '/lazer/deploy/migrate-from-spectator-server',
                },
              ],
            },
            {
              text: '维护',
              items: [
                {
                  text: '添加每日挑战 (Daily Challenge)',
                  link: '/lazer/maintenance/add-daily-challenge',
                },
                {
                  text: '数据重算',
                  link: '/lazer/maintenance/recalculate',
                },
              ],
            },
            {
              text: '开发',
              items: [
                {
                  text: '核心开发',
                  items: [
                    { text: '概览', link: '/lazer/development/core/' },
                    { text: '开发环境与命令', link: '/lazer/development/core/setup' },
                    { text: '项目结构与生命周期', link: '/lazer/development/core/architecture' },
                    { text: '路由、API 与鉴权', link: '/lazer/development/core/routers' },
                    { text: '数据库、模型与迁移', link: '/lazer/development/core/database' },
                    {
                      text: '服务、任务、日志与错误处理',
                      link: '/lazer/development/core/services-tasks',
                    },
                    { text: '代码质量、PR 与性能', link: '/lazer/development/core/quality' },
                  ],
                  link: '/lazer/development/core/',
                },
                {
                  text: '插件开发',
                  items: [
                    {
                      text: '创建并加载插件',
                      link: '/lazer/development/plugin/create-and-load-plugin',
                    },
                    { text: '注册 API', link: '/lazer/development/plugin/api-router' },
                    {
                      text: '定义数据库模型',
                      link: '/lazer/development/plugin/define-database-model',
                    },
                    { text: '事件监听', link: '/lazer/development/plugin/event-listener' },
                    { text: '依赖注入', link: '/lazer/development/plugin/di' },
                  ],
                  link: '/lazer/development/plugin/',
                },
              ],
            },
            {
              text: '参考',
              items: [
                { text: '配置', link: '/lazer/reference/configurations' },
                { text: 'v2 配置', link: '/lazer/reference/v2-configurations' },
                { text: '内置事件', link: '/lazer/reference/builtin-event' },
                { text: '内置依赖注入', link: '/lazer/reference/builtin-di' },
              ],
            },
          ],
          '/g0v0/': [
            { text: '概览', link: '/g0v0/' },
            { text: '与上游的差异', link: '/g0v0/difference' },
            {
              text: '通过客户端连接到服务器',
              link: '/g0v0/login-from-client',
            },
          ],
        },
      },
    },
  },

  themeConfig: {
    socialLinks: [{ icon: 'github', link: 'https://github.com/g0v0-team' }],
    logo: '/favicon.ico',

    footer: {
      message: 'Released under the MIT License',
      copyright: 'Copyright © 2026-present GooGuTeam',
    },

    editLink: {
      pattern: ({ filePath }) => {
        if (filePath.endsWith('v2-configurations.md')) {
          let locale = 'zh-CN'
          if (!filePath.startsWith('lazer/')) {
            // other languages
            locale = filePath.split('/')[0] // get the locale from the path
          }
          return `https://github.com/g0v0-team/g0v0-docs/edit/main/src/data/v2-configuration/${locale}.js`
        } else if (filePath.endsWith('configurations.md')) {
          let locale = 'zh-CN'
          if (!filePath.startsWith('lazer/')) {
            // other languages
            locale = filePath.split('/')[0] // get the locale from the path
          }
          return `https://github.com/g0v0-team/g0v0-docs/edit/main/src/data/configuration/${locale}.js`
        } else {
          return `https://github.com/g0v0-team/g0v0-docs/edit/main/src/${filePath}`
        }
      },
      text: '在 GitHub 上编辑此页',
    },
  },

  lastUpdated: true,
})
