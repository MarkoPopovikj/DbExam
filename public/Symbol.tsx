import type { ImgHTMLAttributes } from "react"

export const Symbol = (props: ImgHTMLAttributes<HTMLImageElement>) => (
  // eslint-disable-next-line @next/next/no-img-element
  <img src="/db.png" alt="DbExam" {...props} />
)
