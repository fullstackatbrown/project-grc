Brown University GRC public-facing website and internal dashboard, live at [grcbrownu.com](https://grcbrownu.com)!.

![Home Page](public/images/home.jpg)
![Clients Page](public/images/clients.jpg)
![Internal Dashboard](public/images/dashboard.jpg)

* Public website contains information about the club for prospective clients and members, hosts insights articles that first-year members write, and current club events.
* Internal dashboard (`/dashboard`) allows for management of club members, events, income and finances, and other executive board management features.

## Important Information:
* Certain fields are auto-populated through our CMS (content management system), Cosmic. This includes:
	- Current members and eboard
	- Club events
	- Insights articles
	- Current and past clients

* Other fields are hard-coded in the website, but can be easily edited in the website's code. For example:
	- To update home page text, edit `app/(main)/home/data.ts`
	- To update the current team picture on the home page, edit `public/home/team.png`.
	- To update dates on the timeline, head over to `app/(main)/{apply,clients}/data.ts` and edit the dates object.
	- If you can't find something you want to edit, search the files for the strings that currently appear on the website, and, if they are "hardcoded", they will appear here. You can then edit them! Otherwise, they are being pulled from the CMS or the dashboard, so you should check there to modify the data.
