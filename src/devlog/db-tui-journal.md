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
    - I figured it out!

## Day 3

Today I mostly just worked on playing with the CSS and HTML dummy layout using WEBTUI. Had a call with Tom and showed him the progress, he said this could be a portfolio piece in itself which is also true! Some suggestions he had: 

- Keep a running notes doc (like this one) and note down every time I have a critique about how Cursor is approaching something
- Also critique/note down when I ask Cursor a question and it doesn't seem to be giving helpful answers (like when I ask it about approaches to breaking out the vim keybindings and it seemed like it was justifying X or Y approach instead of explaining which one is a better design)

One thing that I realized today when I was playing around with the WEBTUI stuff was that trying to lay it out like I would lay out a regular site in CSS (boxes in boxes) doesn't really make sense if I am trying not to use the mouse. 

So I think the interface I want is the spreadsheet taking up most of the browser window. There will be some things across the top, kind of like options... they will be bound to :keypress whatever that is for the setting.

Maybe the db table selector will be based on netrw. So controls:
- select/expand: Enter
- back out: -
- details (editable settings for db connection, table preview for tables): p
- favorite a table: f (this will put an ascii smiley )

Gemini will make a javascript unicode tree-maker when I want it to. (tomorrow)

## Day 4

Today I'm reworking the layout and mapping it into React. I redid it to have buttons that create dialog popups for setup and stuff, so most of the screen real estate is for the table data. 

TODO today: 
- Get layout into React
- Set up mini-buffer for keystrokes
- Set up React components for the dialog box settings
- ctrl-f pagedown, ctrl-b pageup in whatever field is active (table, settings panel)
- j/k up and down an element on the current depth, l/h up/down depth
- :wq save settings in an open panel & close panel
- 


# Running list
Some commands I want for the table interaction eventually: 

- toggle fold, to fold/hide column: za
- move column earlier or later in layout: :m +1 / :m -1 