import { readFileSync } from 'node:fs'
import { validate,previousFeed } from './catalog.mjs'
validate(JSON.parse(readFileSync(process.argv[2],'utf8')),previousFeed())
