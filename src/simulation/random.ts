export class SeededRandom {
  private state: number

  constructor(seed: number) {
    this.state = seed >>> 0 || 1
  }

  next(): number {
    this.state = (this.state * 1664525 + 1013904223) >>> 0
    return this.state / 0xffffffff
  }

  nextGaussian(): number {
    let u = 0
    let v = 0
    while (u === 0) u = this.next()
    while (v === 0) v = this.next()
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v)
  }

  chance(p: number): boolean {
    return this.next() < p
  }

  pick<T>(arr: T[]): T {
    return arr[Math.floor(this.next() * arr.length)]!
  }
}
