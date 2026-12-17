// A copy that does not depend on the terminal. On Windows, Claude Code's own copy can
// fail without a sound, so clip.exe gets the text too. It reads UTF-16 with a byte order
// mark, which keeps accents and emoji intact.
export const copyWithClip = async (text: string): Promise<boolean> => {
  if (process.platform !== 'win32') {
    return false
  }

  try {
    const { spawn } = await import('node:child_process')

    return await new Promise<boolean>(resolve => {
      const child = spawn('clip.exe', [], { stdio: ['pipe', 'ignore', 'ignore'], windowsHide: true })
      child.on('error', () => resolve(false))
      child.on('close', code => resolve(code === 0))
      child.stdin.on('error', () => resolve(false))
      child.stdin.end(Buffer.from('﻿' + text, 'utf16le'))
    })
  } catch {
    return false
  }
}
