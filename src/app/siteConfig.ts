export const siteConfig = {
  name: "DbExam",
  url: "https://db-exam.popovicmarko1343.workers.dev",
  description: "Административен панел за DbExam.",
  baseLinks: {
    home: "/",
    overview: "/admin/overview",
    jobs: {
      types: "/admin/jobs/types",
      lookupValues: "/admin/jobs/lookup-values",
      list: "/admin/jobs/list",
    },
    users: "/admin/users",
  },
}

export type SiteConfig = typeof siteConfig
