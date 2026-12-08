// Turns an HTML string into plain text and keeps its line and paragraph breaks.
export default function htmlToText(html) {
  if (!html) return ''

  // Line breaks in the HTML source are plain spaces, not breaks in the text.
  const source = html.replace(/\s+/g, ' ')

  // A parsed document is inert: its scripts do not run and images do not load.
  const { body } = new DOMParser().parseFromString(source, 'text/html')

  // The source of these elements is not readable text, but textContent has it.
  body.querySelectorAll('script, style').forEach((element) => element.remove())
  body.querySelectorAll('br').forEach((element) => element.replaceWith('\n'))
  // Breaks on both sides also separate a block from loose text before it.
  body.querySelectorAll('p, div, li').forEach((element) => {
    element.prepend('\n\n')
    element.append('\n\n')
  })

  return body.textContent
    .replace(/ *\n */g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
}
