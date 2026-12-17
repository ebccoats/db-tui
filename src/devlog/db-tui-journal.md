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

Just spent too long ASCII-painting the splash page for when the app loads: 
```
                 ______________
               /                \       ______                                  
              |    i know sql    |    //|    | \_____                           
               \_______ ________/     @@|    |       ~-------------,            
         _______       /            |@@@|    |                 _   |_           
       /@@@@/@@@,____ __            |@@@|    |   __ _ _ _ _  _| |__| |__ _  _   
      /@@@@/<{_,\@@@@_  ;           |@@@|    |  / _` | '_| || | '_ \ '_ \ || |  
   /@-- @@@@@/@@@@@@@@\/            |@@@|    |  \__, |_|  \_,_|_.__/_.__/\_, |  
   _/ ~  @@((@{ \_____/             |@@@|    |  |___/               |    |__/   
  |         @\(____n-===            |@@@|    |          _ __  __ ___|__ _____   
   ~ /        ------- )))           |@@@|    |         | '_ \/ _` \ V  V (_-<   
     /   @@@@   \      ~            |@@@|    |         | .__/\__,_|\_/\_//__/   
    /    @@@@@ \ ~\       ____        @@|    |         |_| ________|            
   //   /  @@@@@@@@\   /@@@@@`@\      \\|    |------------~                     
    /      @@@@@@@\@~/@@@ ,---~`@@@|    ~~~~~~                                  
   /         @@@@@/ @@@  /    -----------------------------------------------   
   //        @@@@@@@@   /                                                       
  /              @@@   /          A DATABASE EDITOR FOR                           
  //                  /               
  /         \`       /                SEMI TECHNICAL NON-TECHNICAL PEOPLE   
 /           \\  `~-~\       
```
I used this web tool to do it https://www.asciiart.eu/ascii-draw-studio/app

OK so what I did was I updated the layout.html file (copied it over into devlog folder) and then did this prompt for cursor: 

```
ok look at layout.html . The description of what should happen is in it. I want vim-like keyboard navigation (the menu buttons can be triggered with the keystrokes listed, like \h to trigger the help button). 

Can you break down how I should approach doing all this stuff? Make a list of features and then give me an order of how I can approach this? 

I would like to get one panel at a time working, but I also would like to make the panels components (is component the right word? reuseable for react). 
```

OK I dropped what it recommended into src/devlog/next-steps.md and I took the first step of porting the layout over into components/layout files by making the dog splashscreen into a tsx. It got mad about the symbols in the ASCII so I had to import it from text.

I think I can get the rest working tomorrow! It's 7pm and my brain is tired from making that ASCII dog.

### Some more thoughts on webtui

I like the limited design vocabulary, it's a cool challenge. Also the keyboard-first interaction. 


## Day 4

OK I am starting out by reading the "next steps" doc that Cursor wrote for me at the end of the day yesterday.

#### Some things
- I don't really understand the difference between components and hooks in React
- I do understand state.
- I googled "app shell" and went down a rabbit hole of github searches for pre-set-up repos (boilerplate?). I guess that's the appeal of Ruby on Rails?
- Next Steps is giving me 5 buckets of stuff to work on: App shell, Global keyboard system, App panels, App data table, Backend persistent settings.
- Got sidetracked from reading the whole thing by starting in on porting the layout over. Then got sidetracked googling wtf `@layer base, utils, components` are.
    - QUESTION: in webtui, does utils override components or is it the other way around?? 
- QUESTION: In React where do you get the <head> metadata from?? Is it in main.tsx? 
- setting HTML props in jsx is a pain in the ass. "..." and camelCase... there has to be a better way???
- I'm moving everything out of layout.html and most stuff out of App.tsx. I am getting tons of errors but I figure I will get Cursor to look at what I did and talk me through fixing this stuff and why it broke. 

Ok I moved over everything in the `<style>` tags into style.css and checked that nothing broke. Yay. Now moving it over into the app...

Well everything is pretty broken now, but I think my broken code is clear enough that Cursor can tell me how to fix it.

Feeling very lost. Just copying stuff over by hand, Cursor's explanations are not clicking for me. I will just follow its instructions until something clicks. 


## Day 5

Pretty frustrating. Cursor keeps telling me high level what I need to change and giving snippets of code that, if I understood how React works, I would be able to use as a guide... but becaue I don't understand how React works really yet, I keep just breaking it more as I guess whether the thing goes inside a function or not or whatever. 

So I asked it to give me what the whole files should look like and I will just copy it over and try to figure it out.

#### Stuff I learned:
- You have to import components from their files

Ok now I'm getting sidetracked by updating my vscode vim keymapping... 


## Day 6

Took a break for about a week and a half to work on other things. My todo today:

- Get the display/edit table working
- Understand how the vim keymapping works

First up I am fixing the program so that if one of the db connections does not work, it doesn't crash the program. So that means: 
- Adding a ping function in db.ts
- some other stuff

OK I fixed it. But I kind of misunderstood the project, I have to `npm run server` and `npm run dev` and I thought `npm run server` was literally the database. Cursor explained to me that this is just the API server, which now I understand. The database doesn't have to be a thing running, it's a file somewhere that gets added to by API. Or something like that.

Pushing the commit now

Ok now I am working on getting the selected table's data to display again. I am typing stuff enough to recognize some things and be curious about them, like what are the things I'm importing from 'react' all the time like useEffect, useRef, useState? Also jsx which seems really annoying that I can't use () <> in a return but makes sense I guess, those can live in a string somewhere and code is what matters in the return.

Anyway that's done! 

Next up: 

Then, getting the view panel working. View panel should:
- have an area for instructions/info, then be divided into two vertically scrollable divs (right side, left side). Focus can shift between these two sides, but each side's item will stay selected (so user doesn't lose their place when they switch back and forth, they can do different things in each panel).
- show you all the columns in the selected table, in a navigable tree view. (right side)
    - these should be in a scrollable div on the right hand side of the panel 
    - hitting enter will copy the highlighted column name(s) into the 'selected columns' div (the left one).
    - hitting shift-enter will remove the highlighted column(s) from the 'selected columns' div (the left one).
- show you all the selected columns, in order they will be shown in on the DataTable view. This should be in navigable tree view. (left side)
    - '<' key moves the highlighted column name up in order
    - '>' key moves the highlighted column name down in order
    - let you choose a primary and secondary column to order by. This will be indicated by a badge [1 order] [2 order] next to the column name. This is done by highlighting the column name and pressing 1 or 2 key to toggle it.
    - enter will remove the highlighted item from this div
- at the bottom of the panel will show text '/' and when user pressses '/' they can then type, text will appear as they type and whichever side is in focus will filter column name by whatever is entered into this field (without needing to hit enter).
- behavior for both sides (depending on which one is focused):
    - j/k for navigating up and down the list
    - G jumps to bottom of the list, gg jumps to top of list
    - ctrl-l focuses right div
    - ctrl-h focuses left div


OK I got it to the point where now you can do the basics of the view panel and select columns. Still working on it, but it's working so I'm pushing it to the repo

Slowly working through the view thing...


## Day 7 (a couple weeks later?)

The first thing I want to fix today is that the ID of a row should be pulled and kept with the row even if it is not displayed. 

Also I found out that LazySQL basically does the same thing I'm trying to build... so I had a few days of "what am I even doing?" or like, "why am I building this, if it already exists?" I guess the answer is because I will understand how mine works and I will be learning React better as I go. Mine will be more straightforward for me to extend when I want to add features. 

Ok, I fixed that. It was simple, and I would have not made the mistake if I understood how it worked. Cursor had me do it a dumb way, only pulling in visible columns in tableUtils.ts. 

The things Cursor is saying I should fix today:
- ✅ Keep primaryKey on rows when columns are hidden
- ✅ reopen view restores visibleColumns
- add gg/G and / to View panel
- add sort badges 1 & 2 and client-side sort to View panel
- keymap cleanup, fix tree-list, update instructions


My list of stuff I want to get done today: 
- Change exit edit/commit edit to Esc instead of Enter; make an 'undo' and 'redo' feature mapped to u & ctrl r (like in vim)


Also what I am doing (which is kind of annoying and slow) is switching from VSCode over to neovim. I set it up a week or so ago and then got sidetracked by trying a different keyboard layout so of course now I can't remember most of the stuff related to what I did. So keeping a list of what's annoying:

### Neovim annoying workflow 
- Jumping back to previous file (ctrl + o but there must be a better way)
- Forgot how to navigate when I have the mini filesearcher (MiniPick? MiniFiles?) open.
- making a checkmark is annoying and could be a macro or kept in a register or something
- forgot how to look at error notifications, all I can see is red E
- forgot how to jump to definition or how to search for files that have a word in it


### Neovim handy workflow
- marked spots and jumping around with `ma` and tick a
- ctrl + o to jump back to previous files


#### Stuff to look up:
- useEffect, useRef, useState
- jsx basics & constraints
    - syntax is crazy `{...(id === 'view-select' ? {'size-' : 'full' } : {})}`
- arrow functions again
- const [thing, setThing] = useSomething <--- what is this
- what is the ({},[stuff in here]) thing doing?


# CURRENT VISION
- Functionality
    - SQL queries pane
    - pane view:
        - OK button should map to consistent keypress
        - view pane: 
            - saveable and selectable view setups (ordered lists of colunn with primary and secondary sort indicated and what table it is for.)
    - table data:
        - interaction: 
            - o to add new row to table data (should write to database, you have to fill it out before it saves though; should not be able to fill out any procedurally filled entries)
            - make boolean fields show 'true' & 'false' as text, translate back into boolean; if text entered is not 'true' or 'false', popup should ask whether user meant true or false. 't' and 'f' also acceptable. 
            - Enter creates linebreak in text entry field in table view instead of committing.
            - u (undo) and ctrl + r (redo) work from 'normal' mode of table edit only.
            - register system (y/p copies/pastes into default register but at least 3 others can be used like in vim)
        - guardrails:
            - make primary keys not editable even if displayed in table data view
    - after selecting a database it should be possible to run a sql query (like a join etc) that will then take the result to the view pane.
        - if there is a join, column header backgrounds should be color coded according to which table they are from (which they will be written to). So if two tables in database have a column called "name", both can be displayed and can be written back to their correct table.
    - saveable & selectable SQL queries (save to local yaml file, there can be a default view and other views )
- Layout
    - OK button should align right in View pane, filter should be right under the selected/available panes.
    - hints/instructions organized into columns in the top of panes
    - view pane should be a height that feels right for how many columns there are (and to make it not super pleasant to create huge selected lists


# Running list
Some commands I want for the table interaction eventually: 

- toggle fold, to fold/hide column: za
- move column earlier or later in layout: :m +1 / :m -1 

# Notes on the story of the devlog/for editing

- The first time I built something like this was before vibe coding
- the goal is to be able to interact with content stored in databases without intermediate steps (export to csv from SQL, load up in Google Sheets, edit, export back out to csv, import csv via SQL, update table according to table based on csv)
- The goal is to do an interface that is opinionated about:
    - using keyboard, not mouse (mouse slows you down)
    - making it easy to make many small edits very quickly (meaning that iteration is easier); this means concentrating relevant information on the screen.
        - dadbod for vim makes you update via SQL query
    - allowing the user to decide what information is relevant/irrelevant to them (hiding columns, filtering, marking & filtering)
    - prefer sharp knives over guardrails (but keep the sharp knives in a drawer): make user-written SQL queries possible, but not necessary

- The process of building the Shopify one: exhausting the abilities of existing tools (Logseq (hierarchal information but strained to show large info), Google Sheets (easier to edit, but a pain in the ass to pull from different docs))
