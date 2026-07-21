import './demo.css'
import '../web/register'

document.querySelector<HTMLElement>('#app')!.innerHTML = `
  <section class="demo-shell">
    <header>
      <p>IWANTOOLS / LOCAL UTILITY</p>
      <h1>时间戳转换工具</h1>
      <span>Unix 时间戳与日期时间双向转换，所有输入只在浏览器本地处理。</span>
    </header>
    <iw-timestamp-converter></iw-timestamp-converter>
  </section>
`
