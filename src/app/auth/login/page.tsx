import { LoginForm } from "@/components/auth/LoginForm"
import { Metadata } from "next"
import Image from "next/image"

export const metadata: Metadata = {
  title: "Најава | Систем за донација на податоци",
  description: "Најава на систем за донација на податоци",
  other: {
    preload: "/images/auth-background.jpg",
  },
}

export default function Login() {
  return (
    <div className="flex min-h-screen">
      <div className="flex w-full flex-col justify-center px-4 py-12 sm:px-6 lg:w-1/2 lg:px-8">
        <div className="mx-auto w-full max-w-sm space-y-8">
          <LoginForm />
        </div>
      </div>

      <div className="hidden lg:block lg:w-1/2">
        <div className="relative h-full w-full">
          <div className="absolute inset-0 -mb-1 ml-8 mt-8 overflow-hidden rounded-tl-3xl">
            <div className="pointer-events-none absolute inset-0 z-10 select-none">
              <Image
                src="/images/auth-background.jpg"
                alt="Authentication background"
                fill
                className="object-cover grayscale"
                loading="eager"
                placeholder="blur"
                blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXVGaRmknyJckliyjqTzSlT54b6bk+h0R//2Q=="
                sizes="50vw"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
