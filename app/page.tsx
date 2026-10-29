import Header from "@/components/sections/Header"
import Terminal from "@/components/terminal"
import StatusBar from "@/components/status-bar"

export default function Page() {
  return (
    <>
      <h1 className="sr-only">
        Bagtiyar Rejepov — Full-Stack Engineer (noxur05) from Turkmenistan, based in Tsukuba, Japan.
        Django, React, Next.js, Python on GCP. Also known as noxur 05, nohur05,
        Bagtyyar Rejepov, Bagtyyar Rejepow.
      </h1>
      <Header />
      <main className="term-page">
        <Terminal />
      </main>
      <StatusBar />
    </>
  )
}
