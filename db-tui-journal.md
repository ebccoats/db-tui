# db-TUI journal

Just keeping notes about how I approach this and what problems I run into. 

The point of this is to basically make a multi-tool CMS that makes accessing and sorting material from databases more accessible to me (and eventually, less-technical writers than I am). 

I wrote a version of this as a tool for myself when I was the archivist for the office of the CEO at Shopify, back before vibe-coding was a thing. I used Flask and plain javascript. 

Requirements for this tool:

- it can connect to local and remote databases
- it can retain settings for those databases (so it must have some local data. Maybe not in a database, because if it's a database it needs to be hosted and if it's locally hosted, that could interfere with hosting another local database? Question for later. For now I'll just have it write to TSV.)
- Navigation and interaction design modeled after vim, since keyboard navigation is much quicker than switching between keyboard and mouse.

In my Shopify version of this tool, I coded it so that the info was pulled from a database into a literal HTML table, and the HTML table rows and cells had metadata that could be cross-referenced to update the databases on "save."

I'm curious to rebuild this tool in React. Is the html table still the best approach?

Steps I wrote out:

1. Make hardcoded table
1. Make typescript vim traversal work with the hardcoded table
1. Make a React app out of it
1. Make a local database with dummy data
1. Make a remote database with dummy data
1. Load tables from database

## How I will be using AI

Figuring out the puzzle of how to do this is how you learn, so I don't want to vibecode this thing. I will be using Cursor in "ask" mode to give me step by step instructions and explain things to me, but I want the code to be readable and maintainable which means I want to write it myself.

## Day 2

Ok so at the end of yesterday things broke a little and I got frustrated. I had Cursor write up a next steps doc, and I'm following the steps this morning although I don't really understand exactly what they're doing. 

Yesterday I went in with good intentions, of doing things myself and only asking Cursor for help when I got stuck, but it is annoying to type things over and over so I had it give me examples and I copied the code over manually by typing into VScode. Hopefully I will learn how this stuff works this way. 

### Things I am not sure about/questions I have:

- I am not sure if I structured the vim keymapping and navigation in a smart way to accommodate normal/insert/visual mode eventually. 
- I don't think I structured the database connection to work with any database structure. 