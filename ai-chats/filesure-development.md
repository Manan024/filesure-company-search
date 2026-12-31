# Company search

FileSure (filesure.in) holds the official records of every Indian company and LLP: master data, directors, financials, filings and the original MCA documents. A small team builds it with the best AI tools available.

**Use AI. We expect it.** Claude, ChatGPT, Cursor, Copilot, anything you like. We are not testing whether you can work without AI. We are testing how well you work with it: how you prompt it, how you check it, and what you make with it.

## The task: build a company search

People rarely type a company’s name the way it’s registered. Build a search page over our list of 600 made-up companies that finds the right one anyway. It should:

-   Find companies by name, old name or company number, even with a spelling mistake
-   Show enough to tell two similar companies apart
-   Filter by state and status
-   Make it clear when nothing matches, and what to try next

[**Download the company list (CSV)**](https://careers.filesure.in/public/data/companies.csv)

Then put the page online on any free host (GitHub Pages, Vercel, Netlify, …).

**How we assess the project.** AI steering 35 points, system architecture 20, functionality 20, presentation 15 and design 10. We use automated checks and AI to assess submissions and rank qualified projects for interview slots. Design it as if it were going live on filesure.in tomorrow, for CAs, lawyers and business owners. We will judge:

-   How clear and pleasant it is to use, the first time, with no instructions
-   Layout, typography, spacing and colour
-   How it looks and works on a phone as well as on a laptop
-   What it shows when the input is empty, wrong, or very long

## What to send

1.  **Live link to the page.** It must open for anyone, without signing in.
2.  **Code repository.** A public GitHub link, with all your code pushed.
3.  **Your full AI chats.** Every conversation you had with AI for this task, unedited. We read them to see how you prompt. For Claude.ai or ChatGPT, share links to the chats, **and also save each chat as a Markdown file (.md)** in a folder named **ai-chats** in your repository. Use a chat-export browser extension: it saves the whole chat as Markdown in one click. We need Markdown, not PDF or screenshots. Open the file and check it shows your own messages in full. Don’t ask the AI to write out the chat for you: that is a rewrite, not the chat. We can’t always open share links, and a chat we can’t read counts as not sent. For Claude Code, Cursor or another editor, export the chat history into that same folder.
4.  **A video where you show us your project,** as you would in a live interview. About 5 minutes, 10 at most. How to make it is just below.

**Without the AI chats and the video, the project is not reviewed.**

I have shared the complete project requirements above, and the companies.csv file also.

Before we start coding, I want to understand and plan the project properly.

First, analyse the actual CSV dataset and identify any patterns, duplicate company names, previous names, missing values and edge cases that could affect our search functionality.

The website should be simple, professional, responsive and easy to use for someone visiting it for the first time.

Let's build this step by step. Explain the reasoning behind important decisions and challenge my suggestions if you think there is a better approach.

For now, only analyse the requirements and dataset, and suggest an implementation plan. Don't create or modify any files yet. , first suggest all plan to me how we will execute these project , then we will do the coding.

Show less

Worked for 3m 42s

I’ll inspect the CSV in read-only mode, check which search problems actually occur in the data, and use those findings to propose a phased plan. I’ll leave all files unchanged.

I found eight groups where companies share the same name, state and status. I also verified that some former names match other companies’ current names. I’ll use both cases to define how results should rank and what each result needs to show.

# Company Search — Project Analysis & Implementation Plan

I’ve analysed your actual companies.csv file, including all 600 records, and reviewed the assessment requirements.

**No files have been created or modified. We are still in the planning phase.**

My recommendation is to build a **professional company lookup tool that feels like a real product inside FileSure**, with particular attention to search accuracy, usability and explaining why a company appeared in the results.

The dataset contains several interesting challenges that a basic search implementation would fail to handle.

* * *

# 1\. Understanding the assignment

The primary objective is to help users find the correct legal entity, even when they have incomplete or inaccurate information.

Our target users are:

-   **Chartered accountants** verifying company information.
-   **Lawyers** identifying the correct legal entity.
-   **Business owners** searching for clients, suppliers or competitors.

These users need accuracy, speed and clarity.

### Assessment priorities

| Category | Marks | Our strategy |
| --- | --- | --- |
| AI steering | 35  | Thoughtful prompts, evidence-based decisions, testing and iteration |
| System architecture | 20  | Modular code, separation of concerns and maintainability |
| Functionality | 20  | Accurate search, typo tolerance, filtering and edge cases |
| Presentation | 15  | Professional interface, useful information and smooth interactions |
| Design | 10  | Typography, spacing, colours, responsiveness and accessibility |
| **Total** | **100** |     |

**AI steering carries the highest weight.** Our development process should demonstrate that we understand the problems, question AI recommendations, test the implementation and make informed improvements.

Starting with dataset analysis is a strong first step.

* * *

# 2\. Actual CSV dataset analysis

## 2.1 Dataset overview

| Property | Finding |
| --- | --- |
| Total company records | 600 |
| Total columns | 7   |
| File size | 61,117 bytes |
| Unique company numbers | 600 |
| Unique registered names | 424 |
| Companies with previous names | 90  |
| Companies without previous names | 510 |
| Unique previous names | 86  |
| States | 10  |
| Company statuses | 4   |
| Earliest incorporation | 5 January 1985 |
| Latest incorporation | 17 December 2024 |
| Minimum paid-up capital | ₹2,00,000 |
| Maximum paid-up capital | ₹4,99,00,000 |

The dataset is relatively small and clean, but it contains substantial ambiguity between company names.

## 2.2 Column analysis

| Column | Example | Missing | How we will use it |
| --- | --- | --- | --- |
| company\\_number | U63241UP2023PTC100000 | 0   | Unique identifier and search |
| name | Chandika Textiles Private Limited | 0   | Primary search field |
| old\\_name | Everline Foods Pvt Ltd | 510 | Previous-name search |
| state | Uttar Pradesh | 0   | Filter and identification |
| incorporated | 2023-07-22 | 0   | Distinguish similar companies |
| status | Strike Off | 0   | Filter and status badge |
| paid\\_up\\_capital\\_inr | 14200000 | 0   | Additional identification |

### Data quality findings

-   All 600 company numbers are unique.
-   All incorporation dates are valid.
-   All paid-up capital values are numeric.
-   No unexpected missing values were found.
-   No leading or trailing whitespace was found.
-   No repeated internal whitespace was found in company names.
-   Previous names are optional and should be handled accordingly.

The empty old\_name fields should be omitted from the interface. There is no benefit in showing 510 unnecessary “N/A” labels.

* * *

# 3\. Important patterns and hidden challenges

This is the most important part of the dataset analysis.

## 3.1 Many companies have identical names

There are 600 companies but only 424 distinct registered names.

| Number of companies sharing a name | Distinct names | Companies affected |
| --- | --- | --- |
| 1   | 292 | 292 |
| 2   | 100 | 200 |
| 3   | 24  | 72  |
| 4   | 4   | 16  |
| 5   | 4   | 20  |
| **Total** | **424** | **600** |

**308 companies, or approximately 51.3% of the dataset, share their registered name with another company.**

### Most frequently repeated names

| Company name | Occurrences |
| --- | --- |
| Kaveriya Trading Private Limited | 5   |
| Manthan Logistics Private Limited | 5   |
| Devgiri Chemicals Private Limited | 5   |
| Vasundhra Chemicals Private Limited | 5   |
| Yashodeep Agro Private Limited | 4   |
| Sahyadriya Foods Private Limited | 4   |
| Rangoliya Textiles Private Limited | 4   |
| Parvatiya Trading Private Limited | 4   |

### Why this matters

A search result displaying only the company name and status would be insufficient.

Every result should prominently display:

-   Registered company name
-   Company number (CIN)
-   State
-   Status
-   Incorporation date
-   Paid-up capital
-   Previous name, when available

We must also use company\_number as the unique record identifier throughout the application.

We must never remove records simply because their company names are identical.

* * *

## 3.2 Even state and status cannot always distinguish companies

I found:

-   **28 groups** sharing the same company name and state.
-   **8 groups** sharing the same company name, state and status.

Consider these two actual records.

| Field | Company A | Company B |
| --- | --- | --- |
| Name | Manthan Logistics Private Limited | Manthan Logistics Private Limited |
| State | Telangana | Telangana |
| Status | Active | Active |
| CIN | U16488TG1997PTC100685 | U98736TG2000PTC157129 |
| Incorporated | 23 Oct 1997 | 12 Dec 2000 |
| Paid-up capital | ₹4,29,00,000 | ₹3,28,00,000 |
| Previous name | Harbourly Electricals Private Limited | Harbourly Trading Pvt Ltd |

Both would appear when someone searches for Manthan Logistics and applies Telangana and Active filters.

### Our design decision

We will keep the CIN and incorporation date visible directly in the result.

Users should be able to distinguish these companies without opening multiple detail pages.

* * *

## 3.3 Previous names create search ambiguity

There are 90 companies with a previous name, representing 15% of the dataset.

I also found:

-   86 distinct previous names.
-   Four previous names appearing twice.
-   30 previous-name records exactly matching an existing registered company name.
-   53 previous-name records matching a current name after standardising abbreviations and parentheses.

### Actual example

Someone searches for:

**Aarohan Foods Pvt Ltd**

The dataset contains these relevant companies.

| Current registered name | Previous name | State |
| --- | --- | --- |
| Aarohan Foods Private Limited | —   | Delhi |
| Aarohan Foods Private Limited | —   | Maharashtra |
| Yashodeep Foods India Private Limited | Aarohan Foods Pvt Ltd | Tamil Nadu |
| Parvatiya Packaging India Private Limited | Aarohan Foods Pvt Ltd | Uttar Pradesh |

All four are relevant.

A user could be searching for a currently registered company or a company they remember by its former name.

### Our solution

We will search both fields and explain previous-name matches clearly.

For example:

> **Yashodeep Foods India Private Limited**  
> 🟢 Active  
> Formerly **Aarohan Foods Pvt Ltd**  
> Tamil Nadu · Incorporated 7 August 2015  
> U86370TN2015PTC152471

This makes the result understandable and trustworthy.

We will return each company only once, even if multiple fields match.

* * *

## 3.4 Company naming patterns

The registered names are constructed from a relatively small vocabulary.

I found **25 distinct first words** and **12 industry terms**.

### Examples of recurring first words

-   Aarohan
-   Bluepeak
-   Chandika
-   Devgiri
-   Kaveriya
-   Manthan
-   Quillon
-   Vasundhra
-   Zephyrus

### Industry terms

|     |     |     |
| --- | --- | --- |
| Agro | Chemicals | Electricals |
| Foods | Healthcare | Infra |
| Logistics | Packaging | Software |
| Steels | Textiles | Trading |

This creates many similar combinations.

For example, a user might search for:

-   Manthan Logistics
-   Manthan Trading
-   Manthan Software
-   Manthan

A good search engine must recognise which words provide the strongest evidence.

Generic words such as Private and Limited should contribute less to relevance than distinctive words such as Manthan.

We will derive this behaviour from the data and general search rules, without hardcoding the 25 company prefixes.

* * *

## 3.5 Company suffix variations

The registered names have the following endings.

| Name ending | Records |
| --- | --- |
| Private Limited | 331 |
| India Private Limited | 159 |
| Limited | 58  |
| India Limited | 32  |
| (India) Private Limited | 16  |
| (India) Limited | 4   |
| **Total** | **600** |

Previous names also contain abbreviations.

| Previous-name ending | Records |
| --- | --- |
| Private Limited | 42  |
| Pvt Ltd | 35  |
| Limited | 13  |

### Search behaviour we need

These queries should all find relevant results.

Plain text

`Manthan Logistics Private Limited manthan logistics MANTHAN LOGISTICS Manthan Logistics Pvt Ltd Manthan Logistics Pvt. Ltd. manthan logistics ManthanLogistics`

Similarly:

Plain text

`Girnar Infra India Limited Girnar Infra (India) Limited Girnar Infra India Ltd`

### Important implementation decision

We should standardise these variations internally for searching while preserving the original registered name for display.

We should also retain meaningful distinctions between Limited, Private Limited and names containing India. An exact registered-name match should receive stronger ranking.

* * *

## 3.6 Company number patterns

All 600 company numbers follow a consistent 21-character CIN-style format.

Example:

Plain text

`U63241UP2023PTC100000`

The dataset contains:

| Component | Value |
| --- | --- |
| First character | U   |
| Industry code | 63241 |
| State code | UP  |
| Incorporation year | 2023 |
| Company type | PTC |
| Registration number | 100000 |

### Findings

| Pattern | Count |
| --- | --- |
| PTC | 506 |
| PLC | 94  |
| Unique complete CINs | 600 |
| Unique final six-digit numbers | 600 |

The incorporation year in each CIN also agrees with its incorporation date in this dataset.

### Search examples

| User input | Expected behaviour |
| --- | --- |
| U63241UP2023PTC100000 | Exact company |
| u63241up2023ptc100000 | Same company |
| U63241UP2023 | Matching CIN prefix |
| 100000 | Matching registration number |
| U63241 UP 2023 PTC 100000 | Ignore formatting spaces |
| U63241UP2023PTC100001 | Suggest the closest valid CIN |

### Important distinction

A spelling mistake in a company name and a mistake in a company number have different consequences.

We should be more conservative when matching company numbers.

If someone enters an incorrect CIN, we should label the result as a **close company number match** so the user can verify it.

An exact CIN should always take priority.

* * *

# 4\. State and status analysis

## State distribution

| State | Companies |
| --- | --- |
| Delhi | 70  |
| Uttar Pradesh | 70  |
| Gujarat | 67  |
| Rajasthan | 65  |
| Karnataka | 62  |
| Maharashtra | 60  |
| West Bengal | 57  |
| Tamil Nadu | 52  |
| Kerala | 52  |
| Telangana | 45  |
| **Total** | **600** |

## Status distribution

| Status | Companies | Percentage | Proposed colour |
| --- | --- | --- | --- |
| Active | 339 | 56.5% | Green |
| Amalgamated | 91  | 15.2% | Blue |
| Under Liquidation | 85  | 14.2% | Amber |
| Strike Off | 85  | 14.2% | Red |

### Filter decisions

We will provide:

-   State dropdown
-   Status dropdown
-   Clear filters button
-   Dynamic result count
-   Visible selected filters
-   Filtering even when the search box is empty

The dropdown options will be generated from the dataset.

We should include all statuses by default because a lawyer or CA may specifically be looking for a company that has been struck off or is under liquidation.

* * *

# 5\. Search engine design

This will be the most important technical component of the project.

## 5.1 Recommended approach

I recommend a **hybrid search engine combining exact matching, normalisation, token matching and fuzzy matching**.

A simple JavaScript includes() search will fail on spelling mistakes.

Using a fuzzy search library with its default configuration alone could also produce confusing results, particularly with repeated legal suffixes and similar CINs.

We should explicitly define what makes one result more relevant than another.

## 5.2 Search pipeline

Plain text

`User enters a query │ ▼ Normalise the input │ ▼ Identify name or CIN intent │ ┌─────────┴──────────┐ ▼ ▼ Name matching CIN matching │ │ Current names Exact number Previous names Partial number Word matching Close number Typo tolerance │ │ └─────────┬──────────┘ ▼ Rank the matches │ ▼ Apply state and status │ ▼ Display results and reasons`

## 5.3 Step one — Normalisation

Before searching, we will:

-   Convert text to lowercase.
-   Remove unnecessary spaces.
-   Standardise punctuation.
-   Handle parentheses.
-   Expand common abbreviations.
-   Prepare a compact representation for missing spaces.
-   Preserve the original data.

For example:

| Original query | Normalised query |
| --- | --- |
| MANTHAN LOGISTICS | manthan logistics |
| Manthan Logistics Pvt. Ltd. | manthan logistics private limited |
| Girnar Infra (India) Ltd | girnar infra india limited |
| Manthan Logistics | manthan logistics |

We will prepare searchable versions of the dataset once when it loads.

## 5.4 Step two — Typo tolerance

I recommend using a tested edit-distance implementation that supports adjacent character swaps, such as Damerau–Levenshtein, combined with word-level matching.

Examples:

| User types | Intended term | Mistake |
| --- | --- | --- |
| Manthn | Manthan | Missing letter |
| Manthaan | Manthan | Extra letter |
| Manthna | Manthan | Swapped letters |
| Logistcs | Logistics | Missing letter |
| Kaveria | Kaveriya | Missing letter |
| Texitles | Textiles | Swapped letters |

### Initial tolerance rules

| Word length | Proposed tolerance |
| --- | --- |
| 1–3 characters | Exact or prefix matching |
| 4–7 characters | Up to one edit |
| 8+ characters | Up to two edits |
| Complete CIN | Initially allow one edit for suggestions |

These are starting values. We will adjust them using actual test results.

Excessively permissive fuzzy matching is a common mistake. A search for completely unrelated text should be allowed to return zero results.

## 5.5 Step three — Ranking

Proposed relevance priority:

| Priority | Match type |
| --- | --- |
| 1   | Exact company number |
| 2   | Exact registered name |
| 3   | Exact previous name |
| 4   | Normalised exact name |
| 5   | Strong prefix or complete word match |
| 6   | All meaningful words matched |
| 7   | Partial name or number |
| 8   | Close spelling match |

We will refine the ranking using test cases, including previous-name collisions.

When results are equally relevant, we will use a predictable secondary order such as registered name, state and CIN.

We should avoid automatically ranking Active companies above better textual matches.

## 5.6 Explainable search results

Where helpful, results can include small contextual labels:

-   **Matched previous name**
-   **Close spelling match**
-   **Close CIN match**

We can also highlight matched words within company names.

These features help users understand unexpected results without displaying confusing internal relevance scores.

* * *

# 6\. Website design plan

## 6.1 Design direction

I recommend a restrained, professional financial-services interface.

The page should communicate:

-   Trust
-   Accuracy
-   Clarity
-   Speed
-   Familiarity

I would avoid oversized marketing banners, decorative illustrations, excessive animations and unrelated dashboard charts.

The search functionality should be immediately accessible when the website opens.

Before finalising the visual design, we can review FileSure’s current website for brand consistency. The following palette is a proposed starting point.

### Proposed colour palette

| Purpose | Colour |
| --- | --- |
| Primary navy | #102A43 |
| Primary action blue | #1D4ED8 |
| Background | #F8FAFC |
| Result surfaces | #FFFFFF |
| Main text | #0F172A |
| Secondary text | #475569 |
| Borders | #E2E8F0 |

### Typography

-   **Inter** for the main interface.
-   A readable monospace font for company numbers.
-   Strong company names.
-   Clear secondary information.
-   Comfortable spacing between records.

* * *

## 6.2 Proposed desktop layout

This is a conceptual wireframe.

Plain text

`┌──────────────────────────────────────────────────────────────────────┐ │ FileSure Company Search 600 companies │ ├──────────────────────────────────────────────────────────────────────┤ │ │ │ Find a company │ │ Search by registered name, previous name or CIN. │ │ │ │ ┌────────────────────────────────────────────────────────────────┐ │ │ │ 🔍 Manthan Logistics × │ │ │ └────────────────────────────────────────────────────────────────┘ │ │ │ │ [ All states ▾ ] [ All statuses ▾ ] Clear filters │ │ │ │ 5 companies found Sort by relevance ▾ │ │ │ │ ┌────────────────────────────────────────────────────────────────┐ │ │ │ Manthan Logistics Private Limited ● Active │ │ │ │ U16488TG1997PTC100685 ⧉ │ │ │ │ Formerly Harbourly Electricals Private Limited │ │ │ │ │ │ │ │ Telangana 23 Oct 1997 ₹4,29,00,000 │ │ │ │ State Incorporated Paid-up capital │ │ │ ├────────────────────────────────────────────────────────────────┤ │ │ │ Manthan Logistics Private Limited ● Active │ │ │ │ U98736TG2000PTC157129 ⧉ │ │ │ │ Formerly Harbourly Trading Pvt Ltd │ │ │ │ │ │ │ │ Telangana 12 Dec 2000 ₹3,28,00,000 │ │ │ │ State Incorporated Paid-up capital │ │ │ └────────────────────────────────────────────────────────────────┘ │ │ │ │ Previous 1 2 3 Next │ └──────────────────────────────────────────────────────────────────────┘`

The result count shown here is illustrative of the five identical registered names. The final search may also return relevant variants.

### Why I recommend this layout

A dense seven-column table would create horizontal scrolling on mobile. Large individual cards would make comparing multiple companies unnecessarily slow.

I recommend a **compact, structured list with aligned information**, adapting to a stacked card layout on smaller screens.

* * *

## 6.3 Mobile layout

Plain text

`┌──────────────────────────────────┐ │ FileSure Company Search │ ├──────────────────────────────────┤ │ │ │ Find a company │ │ │ │ ┌──────────────────────────────┐ │ │ │ 🔍 Manthan Logistics × │ │ │ └──────────────────────────────┘ │ │ │ │ [ All states ▾ ] [ Status ▾ ] │ │ │ │ 5 companies found │ │ │ │ ┌──────────────────────────────┐ │ │ │ Manthan Logistics │ │ │ │ Private Limited │ │ │ │ │ │ │ │ ● Active │ │ │ │ │ │ │ │ U16488TG1997PTC100685 ⧉ │ │ │ │ │ │ │ │ Formerly Harbourly │ │ │ │ Electricals Private Limited │ │ │ │ │ │ │ │ Telangana │ │ │ │ Incorporated 23 Oct 1997 │ │ │ │ Paid-up capital ₹4,29,00,000 │ │ │ └──────────────────────────────┘ │ │ │ └──────────────────────────────────┘`

We will ensure:

-   No horizontal page scrolling.
-   Long company names wrap naturally.
-   CINs remain readable and copyable.
-   Touch-friendly buttons.
-   Filters fit comfortably on small screens.
-   Status is communicated through text and colour.
-   Keyboard and screen-reader accessibility.

* * *

# 7\. Handling every important user state

The assignment specifically mentions empty, wrong and very long input. These deserve deliberate design.

| Scenario | Expected behaviour |
| --- | --- |
| First visit | Display all 600 companies with pagination |
| Empty search | Browse companies alphabetically |
| Spaces only | Treat as empty |
| Single character | Conservative prefix matching |
| Correct name | Most relevant companies first |
| Previous name | Show current company and former name |
| Spelling mistake | Show close matches |
| Exact CIN | Show the exact company |
| Incorrect CIN | Clearly label close suggestions |
| Random text | Show a genuine no-results state |
| Very long input | Keep layout stable and explain the input limit |
| Special characters | Handle safely without crashing |
| No results due to filters | Offer to clear filters |
| Missing previous name | Omit the previous-name row |
| Dataset fails to load | Display an error with a retry option |
| User clears search | Retain selected filters |
| User resets everything | Restore the initial directory |

## 7.1 No-results state

For a genuinely unmatched search:

> **No companies found for “xyzabc”**
> 
> Check the spelling, try a shorter company name, or search using the company number.
> 
> **Clear search**

For results excluded by filters:

> **No companies match your selected filters**
> 
> We found 5 matching companies in other states or statuses.
> 
> **Clear filters**

We can calculate the matches before applying filters, allowing us to explain the difference between a failed search and overly restrictive filters.

## 7.2 Very long input

The longest registered name in the dataset is only 45 characters, and company numbers contain 21 characters.

I propose supporting queries up to 200 characters and showing a helpful validation message beyond that limit.

This gives users plenty of room while preventing unnecessary fuzzy-search calculations.

We will ensure the page remains usable when someone pastes thousands of characters.

* * *

# 8\. Recommended technology stack

| Technology | Purpose |
| --- | --- |
| React | Component-based user interface |
| TypeScript | Type safety and maintainable code |
| Vite | Development and production build |
| Tailwind CSS | Responsive styling and consistent design |
| Papa Parse | Reliable CSV parsing |
| Damerau–Levenshtein implementation | Typo tolerance |
| Lucide React | Consistent interface icons |
| Vitest | Search logic and utility testing |
| React Testing Library | Component behaviour testing |
| Playwright | Browser and responsive testing |
| GitHub | Public code repository |
| Vercel | Deployment |

## Why I recommend a frontend-only architecture

The entire dataset is approximately 61 KB.

For 600 records, we can comfortably:

-   Load the dataset once.
-   Parse it in the browser.
-   Prepare a searchable index.
-   Search locally.
-   Apply filters immediately.
-   Deploy as a static website.

A backend, database or external search service would introduce additional complexity without providing a meaningful advantage for this assignment.

### Do we need an AI API for searching?

**No.**

AI is valuable for developing, reviewing and testing this project. The search itself can be deterministic, fast, inexpensive and independently testable.

Using an LLM for every company search would introduce latency, unpredictable results and unnecessary deployment dependencies.

* * *

# 9\. System architecture

The application should be structured so that the search engine can be tested independently from React.

Plain text

`companies.csv │ ▼ CSV Data Loader │ ▼ Validation and Parsing │ ▼ Search Index │ ▼ Company Search Engine ├── Normalisation ├── Name matching ├── CIN matching ├── Typo tolerance └── Relevance ranking │ ▼ Filter and Sort │ ▼ Pagination │ ▼ React Interface`

## Proposed project structure

The following is a plan only. None of these files have been created.

Plain text

`company-search/ │ ├── public/ │ └── data/ │ └── companies.csv │ ├── src/ │ ├── components/ │ │ ├── Header.tsx │ │ ├── SearchBar.tsx │ │ ├── SearchFilters.tsx │ │ ├── CompanyList.tsx │ │ ├── CompanyResult.tsx │ │ ├── StatusBadge.tsx │ │ ├── Pagination.tsx │ │ ├── EmptyState.tsx │ │ └── ErrorState.tsx │ │ │ ├── search/ │ │ ├── normalize.ts │ │ ├── buildIndex.ts │ │ ├── matchName.ts │ │ ├── matchCin.ts │ │ ├── rankResults.ts │ │ └── searchCompanies.ts │ │ │ ├── data/ │ │ └── loadCompanies.ts │ │ │ ├── hooks/ │ │ └── useCompanySearch.ts │ │ │ ├── types/ │ │ └── company.ts │ │ │ ├── utils/ │ │ └── formatters.ts │ │ │ ├── App.tsx │ ├── main.tsx │ └── index.css │ ├── tests/ │ ├── search.test.ts │ ├── normalization.test.ts │ ├── filters.test.ts │ └── company-search.spec.ts │ ├── ai-chats/ │ ├── README.md ├── package.json └── vite.config.ts`

### Architectural principles

1.  Search logic remains independent of the interface.
2.  The original CSV remains unchanged.
3.  Normalised search data is prepared once.
4.  The application uses a single source of truth for filters and queries.
5.  Company numbers identify records.
6.  Components have focused responsibilities.
7.  Tests verify behaviour using the supplied dataset.
8.  The data-loading layer can later be replaced with an API if the dataset grows.

We will avoid introducing unnecessary abstractions or creating separate files for trivial functionality.

* * *

# 10\. Additional features worth including

These features are beyond the minimum requirements but provide practical value.

| Feature | Priority | Benefit |
| --- | --- | --- |
| Copy CIN button | High | Useful for legal and accounting work |
| Match highlighting | High | Explains why results appeared |
| Previous-name labels | High | Prevents confusion |
| Dynamic result count | High | Immediate feedback |
| Clear individual filters | High | Easier recovery |
| Pagination | High | Makes 600 records manageable |
| URL-based search state | High | Shareable searches and browser navigation |
| Keyboard accessibility | High | Faster professional use |
| Sort by name or incorporation date | Medium | Easier comparison |
| Search shortcut / | Optional | Convenience for frequent users |

### URL-based search

For example:

Plain text

`/?q=manthan&state=Telangana&status=Active`

Users could copy this link and share the filtered results with a colleague.

It would also preserve the search when refreshing the page.

### Pagination

I suggest initially displaying 20 results per page.

-   Clear page navigation.
-   Reset to page one when the query or filters change.
-   Display a range such as “Showing 1–20 of 600 companies”.

## Features I would deliberately exclude

-   Login and authentication
-   Admin dashboards
-   AI chatbot
-   Voice search
-   External company enrichment
-   Unnecessary charts
-   Complex company detail pages
-   Dark mode in the initial version

The assignment rewards the quality of the company search experience. We should concentrate our effort there.

* * *

# 11\. Testing strategy

This is an opportunity to demonstrate strong AI steering and engineering judgement.

We should define expected behaviour before building the search engine.

## 11.1 Search test cases

| Test | Input | Expected result |
| --- | --- | --- |
| Empty search |     | All 600 records |
| Exact name | Manthan Logistics Private Limited | All five exact-name records retained |
| Lowercase | manthan logistics | Relevant companies |
| Uppercase | MANTHAN LOGISTICS | Equivalent results |
| Missing letter | Manthn Logistics | Manthan Logistics matches |
| Swapped letters | Manthna Logistics | Manthan Logistics matches |
| Abbreviation | Manthan Logistics Pvt Ltd | Relevant registered names |
| Missing spaces | ManthanLogistics | Relevant companies |
| Previous name | Harbourly Electricals Private Limited | Includes the relevant Manthan company |
| Previous-name collision | Aarohan Foods Pvt Ltd | Includes current and former-name matches |
| Parentheses | Girnar Infra India Limited | Includes Girnar Infra (India) Limited |
| Exact CIN | U63241UP2023PTC100000 | Chandika Textiles Private Limited |
| Partial CIN | 100000 | Relevant company number |
| Incorrect CIN | U63241UP2023PTC100001 | Clearly labelled close suggestion |
| Random input | zzzzxyzabcd | No irrelevant results |
| Excessive input | 1,000 characters | Stable layout and useful message |

## 11.2 Filter tests using verified data

| Filter selection | Expected records |
| --- | --- |
| No filters | 600 |
| Active | 339 |
| Amalgamated | 91  |
| Strike Off | 85  |
| Under Liquidation | 85  |
| Delhi | 70  |
| Maharashtra | 60  |
| Telangana | 45  |
| Exact Manthan Logistics name + Telangana + Active | 2 exact-name records |

## 11.3 Automated dataset-wide testing

Instead of testing only a handful of examples, we can verify:

-   Every one of the 600 CINs retrieves its corresponding company.
-   Every registered name retrieves its associated records.
-   All 90 previous-name records are searchable.
-   Duplicate company names remain separate.
-   No company appears twice in a result list.
-   Filter totals agree with the original CSV.
-   Generated spelling mistakes recover the intended companies at a measurable rate.
-   Unrelated queries have a low false-positive rate.

We should measure and document the results instead of claiming perfect search accuracy without evidence.

## 11.4 Responsive testing

We will test representative viewport widths.

| Device | Width |
| --- | --- |
| Small mobile | 320px |
| Standard mobile | 375px |
| Large mobile | 430px |
| Tablet | 768px |
| Laptop | 1366px |
| Desktop | 1920px |

We will also verify keyboard navigation, visible focus indicators, colour contrast, text wrapping, clipboard behaviour and browser console errors.

* * *

# 12\. Performance targets

These are proposed engineering targets to verify during development.

| Metric | Target |
| --- | --- |
| Search computation | Under 50 ms for typical queries |
| Search responses | Immediate visual feedback |
| Data loading | Once per application load |
| Horizontal overflow | None |
| Console errors | Zero |
| Lighthouse performance | 95+ where practical |
| Lighthouse accessibility | 95+ where practical |
| Exact CIN lookup accuracy | 100% |
| Registered-name retrieval | 100% |
| Previous-name retrieval | 100% |

For this dataset size, I would first attempt immediate search as the user types. We can introduce a short debounce only if performance measurements justify it.

* * *

# 13\. Step-by-step execution roadmap

We will work through the project in manageable phases, reviewing important outcomes as we go.

| Phase | Work | Deliverable |
| --- | --- | --- |
| **1\\. Analysis** | Requirements, dataset inspection, edge cases | Completed in this response |
| **2\\. Product design** | Brand review, final layout, interactions and visual direction | Agreed interface design |
| **3\\. Project setup** | React, TypeScript, Vite, styling and test configuration | Working project foundation |
| **4\\. Data layer** | CSV loading, parsing, validation and indexing | Verified 600-record dataset |
| **5\\. Search engine** | Normalisation, typo correction, CIN search and ranking | Independently tested search |
| **6\\. User interface** | Search bar, filters, results and pagination | Functional search page |
| **7\\. Integration** | Connect search, filters, URL state and feedback | Complete application |
| **8\\. Refinement** | Mobile design, empty states, accessibility and polish | Production-quality interface |
| **9\\. Quality assurance** | Automated tests, browser testing and performance checks | Verified test results |
| **10\\. Documentation** | README, architecture, setup and design decisions | Submission-ready documentation |
| **11\\. Deployment** | Public GitHub repository and Vercel deployment | Public repository and live URL |
| **12\\. Submission** | Chat exports, video preparation and final verification | Complete submission package |

I recommend building and testing the search engine before investing heavily in the final interface. This reduces the risk of having a polished website that fails the core functionality assessment.

* * *

# 14\. AI steering strategy — 35 marks

This deserves special attention because it represents more than one-third of the assessment.

Our conversations should naturally demonstrate the following process.

### Stage 1 — Investigation

-   Understand the assignment.
-   Inspect the actual dataset.
-   Identify assumptions.
-   Discover duplicate names and ambiguous records.

### Stage 2 — Technical reasoning

-   Compare search approaches.
-   Justify technology choices.
-   Decide how to handle false positives.
-   Establish ranking rules.

### Stage 3 — Implementation

-   Develop focused features.
-   Understand important code decisions.
-   Use tests to verify correctness.
-   Keep changes manageable.

### Stage 4 — Critical review

-   Identify incorrect search results.
-   Challenge ranking decisions.
-   Test unusual user behaviour.
-   Review the mobile experience.
-   Remove unnecessary complexity.

### Stage 5 — Verification

-   Run automated tests.
-   Check the production build.
-   Review accessibility.
-   Verify the deployed application.
-   Document known limitations honestly.

The important thing is that these are genuine engineering decisions made during development.

### Important requirement about chat history

The assignment explicitly requires original, unedited AI conversations.

Because we are currently working in Codex, we should preserve this conversation from the beginning and use the available conversation-history export mechanism to obtain the original transcripts in Markdown.

The final repository should contain something like:

Plain text

`ai-chats/ ├── 01-project-planning.md ├── 02-search-development.md ├── 03-interface-development.md └── 04-testing-and-review.md`

The actual filenames and number of files should reflect the real exported conversations.

**We must not generate reconstructed chat transcripts or summaries and present them as original exports.** We should verify the export workflow early in development and check that your complete messages are preserved.

* * *

# 15\. GitHub and deployment plan

## GitHub

Suggested repository name:

Plain text

`filesure-company-search`

We will use meaningful commits throughout development.

Example commit sequence:

Plain text

`chore: initialize React and TypeScript project feat: load and validate company dataset feat: implement company name normalization feat: add typo-tolerant search and relevance ranking test: verify duplicate and previous-name matching feat: build responsive company search interface feat: add filters and URL-based search state fix: improve handling of ambiguous company numbers test: add browser and accessibility checks docs: document architecture and search decisions`

## README

The README should contain:

-   Live website link
-   Project overview
-   Screenshots
-   Features
-   Technology stack
-   Local installation instructions
-   Testing instructions
-   Search algorithm explanation
-   Architecture decisions
-   Dataset observations
-   Known limitations
-   AI usage and chat references

## Hosting

I recommend Vercel for this static application, with GitHub Pages as a fallback.

Before submission, we will verify that:

-   The public link opens without authentication.
-   The CSV loads correctly in production.
-   Search and filters work on mobile.
-   Refreshing a shared search URL works.
-   The GitHub repository is publicly accessible.
-   The repository contains the complete source code.

* * *

# 16\. Video presentation plan

The assignment requests approximately five minutes. The detailed video instructions mentioned in the brief were not included in your message, so this is a provisional structure.

| Time | Topic |
| --- | --- |
| 0:00–0:30 | Introduction and problem statement |
| 0:30–1:10 | Dataset discoveries and duplicate companies |
| 1:10–2:00 | Search, abbreviations and spelling mistakes |
| 2:00–2:40 | Previous names and CIN matching |
| 2:40–3:15 | Filters, empty states and mobile experience |
| 3:15–4:00 | Architecture and technology decisions |
| 4:00–4:35 | AI collaboration and testing |
| 4:35–5:00 | Limitations, improvements and conclusion |

The strongest demonstration will be the two Manthan Logistics companies from Telangana. You can explain how discovering that ambiguity directly influenced your interface design.

That shows genuine product thinking.

* * *

# 17\. Final submission checklist

### Functionality

-   Search by registered name
-   Search by previous name
-   Search by company number
-   Spelling mistake tolerance
-   State filtering
-   Status filtering
-   Combined filters
-   Accurate relevance ranking
-   Duplicate company handling
-   Clear empty and error states

### User experience

-   Professional visual design
-   Responsive mobile layout
-   Readable company information
-   Copyable CIN
-   Indian currency formatting
-   Accessible keyboard navigation
-   Long input handling
-   Clear search and filter controls

### Engineering

-   Modular TypeScript architecture
-   Automated search tests
-   Dataset-wide verification
-   Browser tests
-   Production build
-   Performance review
-   Documentation

### Submission

-   Public live website
-   Public GitHub repository
-   Complete original AI chat exports
-   Chat share links where applicable
-   Five-minute demonstration video
-   Final public-access verification

* * *

# 18\. My final recommendation

We should focus on four things that could genuinely distinguish this submission.

1.  **Search intelligence** — handle real spelling mistakes, abbreviations, previous names and incomplete company numbers.
2.  **Entity identification** — make it easy to distinguish companies with identical names, states and statuses.
3.  **Professional usability** — deliver a clean, fast experience suitable for people performing serious company research.
4.  **Evidence-based development** — demonstrate how actual dataset findings influenced our implementation and how we verified the results.

The biggest opportunity in this assignment is the dataset itself. More than half of its companies share a registered name with another record. Designing specifically for that problem gives us a stronger product direction than adding unrelated features.

* * *

**Current progress**

| Milestone | Status |
| --- | --- |
| Requirements analysis | ✅ Completed |
| Actual CSV analysis | ✅ Completed |
| Duplicate and edge-case investigation | ✅ Completed |
| Architecture proposal | ✅ Completed |
| Implementation roadmap | ✅ Completed |
| Coding | ⏳ Not started |
| Files created or modified | **None** |

**Next step — Phase 2: Finalise the UI/UX design and search behaviour.** We can review FileSure’s existing visual identity, settle on the layout and agree on the critical search interactions before writing our first application code.

Let's move to Phase 2. Review FileSure's existing website and suggest the final UI/UX design for desktop and mobile, including how the search results and filters should look and behave. Don't start coding yet.

Worked for 3m 53s

I’ll review FileSure’s public site and search experience, then use what I find to recommend desktop and mobile layouts. I’ll keep this phase read-only.

The web reader couldn’t open FileSure’s homepage. I’ll use the computer-use skill to inspect the site in a browser and check the layout directly.

# Phase 2 — UI/UX Design & Product Decisions

I reviewed FileSure’s existing website, tested its company search with **Infosys**, inspected the search suggestions and results, and checked how the interface adapts to a mobile screen.

My recommendation is to build a **simplified, brand-consistent version of FileSure’s company search**, with improvements specifically designed around our dataset.

**No coding has started, and no project files have been created or modified.**

* * *

# 1\. Review of FileSure's existing website

I inspected these three pages directly:

-   [FileSure homepage](https://www.filesure.in/)
-   [FileSure company search](https://www.filesure.in/search)
-   [FileSure search results for Infosys](https://www.filesure.in/search?q=Infosys)

## 1.1 Existing visual identity

FileSure has a clean, professional, predominantly white interface with purple branding.

| Design element | Existing FileSure website |
| --- | --- |
| Primary colour | Purple #A860B9 |
| Typography | Geist |
| Background | White |
| Primary text | Dark navy / charcoal |
| Secondary text | Muted grey |
| Buttons | Purple with white text |
| Search box | Rounded white input with purple focus |
| Borders | Thin light-grey borders |
| Status indicators | Small coloured badges |
| Desktop results | Structured table |
| Mobile results | Individual company cards |
| Icons | Minimal outline icons |

I verified the primary button colour and font directly from the website.

### A change from our Phase 1 proposal

In Phase 1, I suggested blue and navy with Inter typography.

After reviewing the actual product, I recommend changing that direction.

We should use **FileSure's purple identity and Geist typography** so that our application feels like it belongs in their existing product.

* * *

## 1.2 How their current search works

The existing website provides:

-   A prominent search input.
-   Companies and Directors selection.
-   A purple Search button.
-   Live search suggestions.
-   Highlighting of matching text.
-   Previous company names.
-   Company numbers, states and incorporation dates.
-   Coloured company status badges.
-   A separate results view.
-   Sorting, filtering and pagination.

Their desktop results follow approximately this structure:

Plain text

`Company Status Type State Incorporated Paid-up capital ───────────────────────────────────────────────────────────────────────── Infosys Ltd Active Public KA 2 Jul 1981 ₹2,029.29 Cr CIN... ───────────────────────────────────────────────────────────────────────── Infosys BPM Active Public KA 3 Apr 2002 ₹33.83 Cr Formerly... CIN...`

On mobile, these records become cards, and additional filtering controls are accessible through a **Sort and filter** button.

## 1.3 What we should retain and improve

| Existing behaviour | Our decision | Reason |
| --- | --- | --- |
| Purple branding | Retain | Brand consistency |
| Geist typography | Retain | Familiar appearance |
| Search suggestions | Adapt | Update the full results immediately |
| Desktop table | Retain | Easier company comparison |
| Mobile cards | Retain | Better readability |
| Previous-name display | Improve | Explicitly explain previous-name matches |
| CIN display | Improve | Keep it readable and copyable |
| Active / Not active filters | Expand | Our dataset contains four meaningful statuses |
| Secondary search box | Remove | One search input is sufficient |
| Companies / Directors selector | Remove | Our dataset only contains companies |
| Multiple filter controls | Simplify | Only state and status are required |
| Marketing navigation | Remove | Keep the user focused on company lookup |
| Sign-in and subscription prompts | Remove | The assignment requires public access |

One issue I observed on the desktop results page was that long company numbers could wrap onto another line because the company column was narrow.

Our layout should prevent this wherever possible.

* * *

# 2\. Final design concept

## Product name

**FileSure — Company Search**

The page should feel like a dedicated search utility within FileSure.

### Design principles

1.  **Search first.** Users immediately know where to begin.
2.  **Comparison friendly.** Users can distinguish similar legal entities quickly.
3.  **Minimal interaction.** Important information is visible without additional clicks.
4.  **Transparent matching.** Users understand why a result appeared.
5.  **Responsive by design.** Mobile users receive the same information as desktop users.
6.  **Honest data presentation.** Clearly identify the fictional dataset as sample data.

* * *

# 3\. Final desktop design

I recommend the following layout for laptop and desktop screens.

## Desktop wireframe

Plain text

`┌──────────────────────────────────────────────────────────────────────────────────────────┐ │ │ │ FILESURE │ Company Search Sample dataset │ │ │ ├──────────────────────────────────────────────────────────────────────────────────────────┤ │ │ │ │ │ Find a company │ │ Search by company name, previous name or CIN. │ │ │ │ ┌───────────────────────────────────────────────────────────────┐ │ │ │ ⌕ Manthan Logistics × [Search] │ │ │ └───────────────────────────────────────────────────────────────┘ │ │ │ │ Try Manthan Logistics Aarohan Foods U63241UP2023PTC100000 │ │ │ │ │ │ [ All states ▾ ] [ All statuses ▾ ] │ │ │ │ 7 companies found Sort by Relevance ▾ │ │ │ │ ┌───────────────────────────────────────────────────────────────────────────────┐ │ │ │ COMPANY STATUS STATE INCORPORATED CAPITAL│ │ │ ├───────────────────────────────────────────────────────────────────────────────┤ │ │ │ Manthan Logistics Pvt Ltd ● Active Telangana 23 Oct 1997 ₹4.29 Cr│ │ │ │ U16488TG1997PTC100685 ⧉ │ │ │ │ Formerly Harbourly Electricals Private Limited │ │ │ ├───────────────────────────────────────────────────────────────────────────────┤ │ │ │ Manthan Logistics Pvt Ltd ● Active Telangana 05 Dec 2000 ₹3.28 Cr│ │ │ │ U98736TG2000PTC157129 ⧉ │ │ │ │ Formerly Harbourly Trading Pvt Ltd │ │ │ ├───────────────────────────────────────────────────────────────────────────────┤ │ │ │ Manthan Logistics Pvt Ltd ● Active Karnataka 25 Apr 1994 ₹6 L │ │ │ │ U41667KA1994PTC104110 ⧉ │ │ │ ├───────────────────────────────────────────────────────────────────────────────┤ │ │ │ Manthan Logistics Limited Amalgamated Kerala 17 Feb 2018 ₹3.03 Cr│ │ │ │ U10105KL2018PLC137675 ⧉ │ │ │ └───────────────────────────────────────────────────────────────────────────────┘ │ │ │ │ Showing 1–7 of 7 companies │ │ │ │ ─────────────────────────────────────────────────────────────────────────────── │ │ Sample company directory · 600 fictional company records │ │ │ └──────────────────────────────────────────────────────────────────────────────────────────┘`

The wireframe uses shortened names and capital amounts to fit the text illustration. The implemented interface will preserve complete registered names and exact capital values.

* * *

# 4\. Desktop component design

## 4.1 Header

A simple white header, approximately 64px high.

Plain text

`FILESURE │ Company Search Sample dataset`

### Left side

-   FileSure branding in purple.
-   A thin vertical divider.
-   Company Search in dark text.

### Right side

-   A subtle sample dataset label.

### Why keep the sample label?

Our dataset contains fictional companies. The application should make that clear so visitors cannot mistake demonstration records for official MCA information.

We should avoid unrelated navigation links, fake login buttons and non-functional menus.

* * *

## 4.2 Search section

This will be the most prominent component.

### Heading

**Find a company**

### Supporting text

Search by company name, previous name or CIN.

### Search input

Plain text

`┌────────────────────────────────────────────────────────────────┐ │ ⌕ Enter company name or CIN… × [Search] │ └────────────────────────────────────────────────────────────────┘`

### Specifications

| Property | Proposed value |
| --- | --- |
| Maximum width | 760px |
| Height | 56px |
| Border radius | 12px |
| Input font size | 16px |
| Search icon | 20px |
| Focus outline | Purple |
| Search button | Solid purple |
| Background | White |

### Behaviour

-   Search results update while typing.
-   The Search button and Enter key confirm the query.
-   Pressing Enter can move attention to the results.
-   The clear button appears when text is entered.
-   Clearing the input preserves the filters.
-   Keyboard users can focus the input with Ctrl + K or Cmd + K.

### Should we add autocomplete suggestions?

My recommendation is to **skip a separate autocomplete dropdown in the first version**.

FileSure operates over a much larger directory. Our dataset contains only 600 companies, and the full result list can update instantly.

Displaying suggestions and a second set of results simultaneously would duplicate information and could obscure the filters.

We can revisit autocomplete after testing.

* * *

## 4.3 Example searches

Below the search input, when it is empty:

Plain text

`Try [Manthan Logistics] [Aarohan Foods] [U63241UP2023PTC100000]`

These examples come from the actual dataset.

| Example | Demonstrates |
| --- | --- |
| Manthan Logistics | Similar and duplicate companies |
| Aarohan Foods | Current and previous-name matches |
| U63241UP2023PTC100000 | Exact company number lookup |

Clicking an example fills the search box and updates the results.

These examples disappear once the user enters a query, keeping the interface compact.

I recommend including them because the companies are fictional. First-time visitors may otherwise have no idea what to search for.

* * *

# 5\. Final filter design

We have only two required filters, so both should be visible.

## Default state

Plain text

`[ All states ▾ ] [ All statuses ▾ ]`

## Applied state

Plain text

`[ Telangana ▾ ] [ Active ▾ ] Clear filters`

Selected filters receive a subtle purple border and background.

We do not need a permanent sidebar or a large filter drawer.

## 5.1 State dropdown

Plain text

`┌────────────────────────────┐ │ ✓ All states 600 │ │ Delhi 70 │ │ Gujarat 67 │ │ Karnataka 62 │ │ Kerala 52 │ │ Maharashtra 60 │ │ Rajasthan 65 │ │ Tamil Nadu 52 │ │ Telangana 45 │ │ Uttar Pradesh 70 │ │ West Bengal 57 │ └────────────────────────────┘`

States will be displayed alphabetically.

## 5.2 Status dropdown

Plain text

`┌───────────────────────────────┐ │ ✓ All statuses 600 │ │ ● Active 339 │ │ ● Amalgamated 91 │ │ ● Strike Off 85 │ │ ● Under Liquidation 85 │ └───────────────────────────────┘`

The counts above represent the verified initial dataset.

## 5.3 Dynamic filter counts

This is an enhancement I strongly recommend.

When someone searches for **Manthan Logistics**, the available filter counts should update.

I rechecked the CSV and found seven companies whose registered names begin with that phrase.

| State | Matching companies |
| --- | --- |
| Karnataka | 1   |
| Kerala | 1   |
| Maharashtra | 1   |
| Rajasthan | 2   |
| Telangana | 2   |
| **Total** | **7** |

Their status distribution is:

| Status | Matching companies |
| --- | --- |
| Active | 4   |
| Amalgamated | 3   |
| Strike Off | 0   |
| Under Liquidation | 0   |

The dropdown can therefore show:

Plain text

`All statuses 7 Active 4 Amalgamated 3 Strike Off 0 Under Liquidation 0`

If Telangana is selected, the status counts should reflect the two matching Telangana companies.

Each filter's counts will consider the search query and the other filter, so users can see which alternatives remain available.

### Filter behaviour

-   Single selection per dropdown.
-   Changes apply immediately.
-   State and status work together.
-   Filters work without a search query.
-   Changing a filter resets pagination to page one.
-   Clear filters removes state and status while preserving the query.
-   Reset all removes the query, filters and custom sorting.

* * *

# 6\. Search results design

## 6.1 Desktop results table

After examining FileSure's existing product, I recommend a five-column table.

| Company | Status | State | Incorporated | Paid-up capital |
| --- | --- | --- | --- | --- |
| **Manthan Logistics Private Limited** \\`U16488TG1997PTC100685\\` ⧉ Formerly Harbourly Electricals Private Limited | 🟢 Active | Telangana | 23 Oct 1997 | ₹4,29,00,000 |
| **Manthan Logistics Private Limited** \\`U98736TG2000PTC157129\\` ⧉ Formerly Harbourly Trading Pvt Ltd | 🟢 Active | Telangana | 5 Dec 2000 | ₹3,28,00,000 |
| **Manthan Logistics Private Limited** \\`U41667KA1994PTC104110\\` ⧉ | 🟢 Active | Karnataka | 25 Apr 1994 | ₹6,00,000 |
| **Manthan Logistics Limited** \\`U10105KL2018PLC137675\\` ⧉ | 🔵 Amalgamated | Kerala | 17 Feb 2018 | ₹3,03,00,000 |

These are actual records from your CSV.

### Proposed column widths

| Column | Width |
| --- | --- |
| Company information | 40% |
| Status | 17% |
| State | 13% |
| Incorporated | 14% |
| Paid-up capital | 16% |

The Company column combines three related fields:

-   Registered name
-   CIN
-   Previous name, if available

This allows us to display all seven CSV fields using five columns.

## 6.2 Company information hierarchy

Plain text

`Manthan Logistics Private Limited U16488TG1997PTC100685 ⧉ Formerly Harbourly Electricals Private Limited`

| Element | Styling |
| --- | --- |
| Registered name | 15–16px, semibold, dark |
| CIN | 13px, monospace, muted dark grey |
| Previous name | 13px, secondary grey |
| Copy button | Small outline icon |
| Matching words | Highlighted purple with sufficient contrast |

Company names should wrap naturally if required. We will avoid cutting off distinguishing words with ellipses.

## 6.3 Copy CIN functionality

Every company number will have a copy button.

Plain text

`U16488TG1997PTC100685 ⧉`

After clicking:

Plain text

`U16488TG1997PTC100685 ✓ Copied`

The confirmation will disappear after a short delay.

This is especially useful for CAs and lawyers copying numbers into external documents or portals.

## 6.4 Paid-up capital format

FileSure displays compact financial values such as ₹33.83 Cr.

For this project, I recommend showing exact Indian-formatted values whenever space permits.

| CSV value | Display |
| --- | --- |
| 200000 | ₹2,00,000 |
| 1500000 | ₹15,00,000 |
| 14200000 | ₹1,42,00,000 |
| 42900000 | ₹4,29,00,000 |

The dataset's highest capital value is ₹4,99,00,000, so exact formatting is practical.

Capital values should be right-aligned on desktop using tabular numerals to improve comparison.

* * *

# 7\. Status badge design

We will follow FileSure's approach of using small, softly coloured badges.

| Status | Background | Text colour | Appearance |
| --- | --- | --- | --- |
| 🟢 Active | #ECFDF3 | #067647 | Green |
| 🔵 Amalgamated | #EFF6FF | #1D4ED8 | Blue |
| 🔴 Strike Off | #FEF2F2 | #B91C1C | Red |
| 🟠 Under Liquidation | #FFFBEB | #92400E | Amber |

### Styling

-   Small coloured dot.
-   Light background.
-   Rounded pill shape.
-   12–13px medium-weight text.
-   Complete status text.

The actual interface will use simple CSS dots instead of emoji.

All four statuses will remain distinguishable without relying on colour alone.

* * *

# 8\. How special search matches should appear

This is where our application can provide a particularly good experience.

## 8.1 Normal company-name match

Search query:

Plain text

`Manthan`

Result:

> **Manthan** Logistics Private Limited &nbsp; 🟢 Active  
> U16488TG1997PTC100685 ⧉  
> Formerly Harbourly Electricals Private Limited  
> Telangana · 23 Oct 1997 · ₹4,29,00,000

Only the matching text receives emphasis.

## 8.2 Previous-name match

Search query:

Plain text

`Harbourly Electricals`

Result:

> **Manthan Logistics Private Limited** &nbsp; 🟢 Active  
> U16488TG1997PTC100685 ⧉  
> Formerly **Harbourly Electricals** Private Limited  
> **Matched previous name**  
> Telangana · 23 Oct 1997 · ₹4,29,00,000

The current registered name remains the title.

The previous name is highlighted so the user understands the relationship.

## 8.3 Spelling mistake

Search query:

Plain text

`Manthn Logistcs`

If the search engine has a strong correction candidate:

> Showing close matches for **“Manthn Logistcs”**  
> Did you mean **Manthan Logistics**?

The suggested correction is clickable.

We should preserve the user's original input until they choose the correction.

## 8.4 Incorrect company number

Search query:

Plain text

`U63241UP2023PTC100001`

Proposed feedback:

> **No exact CIN found**
> 
> We found a similar company number. Verify it before using this record.

Then display the relevant result:

> **Chandika Textiles Private Limited**  
> U63241UP2023PTC100000 ⧉  
> Close CIN match  
> Uttar Pradesh · Strike Off · 22 Jul 2023

This distinction is important because an incorrect identifier could point to the wrong legal entity.

* * *

# 9\. Sorting and pagination

## 9.1 Sorting

Plain text

`7 companies found Sort by [ Relevance ▾ ]`

Proposed options:

-   Relevance
-   Company name A–Z
-   Company name Z–A
-   Newest incorporated
-   Oldest incorporated
-   Highest paid-up capital
-   Lowest paid-up capital

### Default behaviour

-   Empty search → Company name A–Z.
-   Search query → Relevance.
-   User-selected sorting → Respect their selection until reset.

## 9.2 Pagination

FileSure currently uses 25 results per page on the search page I inspected.

I recommend adopting the same number.

Plain text

`Showing 1–25 of 600 companies ‹ Previous 1 2 3 ... 24 Next ›`

This gives us 24 pages for the entire dataset.

For fewer than 26 results, hide unnecessary pagination controls.

On page changes, return the user to the beginning of the results section.

* * *

# 10\. Final mobile design

Mobile should receive a dedicated layout.

## Mobile wireframe

Plain text

`┌─────────────────────────────────────┐ │ │ │ FILESURE Sample data │ │ │ ├─────────────────────────────────────┤ │ │ │ Find a company │ │ Search by company name, previous │ │ name or CIN. │ │ │ │ ┌───────────────────────────────┐ │ │ │ ⌕ Manthan Logistics × [→] │ │ │ └───────────────────────────────┘ │ │ │ │ ┌──────────────┐ ┌──────────────┐ │ │ │ Telangana ▾ │ │ Active ▾ │ │ │ └──────────────┘ └──────────────┘ │ │ │ │ Clear filters │ │ │ │ 2 companies Relevance ▾ │ │ │ │ ┌───────────────────────────────┐ │ │ │ │ │ │ │ Manthan Logistics │ │ │ │ Private Limited │ │ │ │ │ │ │ │ ● Active │ │ │ │ │ │ │ │ U16488TG1997PTC100685 ⧉ │ │ │ │ │ │ │ │ Formerly Harbourly Electricals│ │ │ │ Private Limited │ │ │ │ │ │ │ │ ───────────────────────────── │ │ │ │ │ │ │ │ State Incorporated │ │ │ │ Telangana 23 Oct 1997 │ │ │ │ │ │ │ │ Paid-up capital │ │ │ │ ₹4,29,00,000 │ │ │ │ │ │ │ └───────────────────────────────┘ │ │ │ │ ┌───────────────────────────────┐ │ │ │ Manthan Logistics │ │ │ │ Private Limited │ │ │ │ │ │ │ │ ● Active │ │ │ │ U98736TG2000PTC157129 ⧉ │ │ │ │ ... │ │ │ └───────────────────────────────┘ │ │ │ └─────────────────────────────────────┘`

## 10.1 Mobile design decisions

### Search

-   Full-width search input.
-   Minimum 16px input text.
-   Compact search button with an accessible label.
-   Visible clear button.
-   No automatic keyboard opening on arrival.

### Filters

FileSure's mobile website hides some additional filtering controls behind a button.

For our application, I recommend keeping both dropdowns visible.

Plain text

`[ All states ▾ ] [ All statuses ▾ ]`

There are only two filters. Hiding them would introduce an unnecessary interaction.

When the viewport is too narrow to display their selected values comfortably, they can stack vertically.

### Results

-   One company per card.
-   Complete company names.
-   Visible status.
-   Copyable CIN.
-   Previous name when present.
-   Two-column metadata layout when space permits.
-   Exact paid-up capital.
-   Minimal card shadow or border.

### Pagination

Plain text

`[ ‹ Previous ] 1 / 24 [ Next › ]`

No horizontal scrolling or tiny page-number buttons.

* * *

# 11\. Empty, incorrect and long-input states

The assignment explicitly evaluates these scenarios. We should design each one carefully.

## 11.1 First visit

When the application opens:

Plain text

`Find a company Search by company name, previous name or CIN. [ ⌕ Enter a company name or CIN… Search ] Try Manthan Logistics Aarohan Foods ... [ All states ▾ ] [ All statuses ▾ ] 600 companies Name A–Z ▾ ┌──────────────────────────────────────────────┐ │ Aarohan ... │ │ Aarohan ... │ │ ... │ └──────────────────────────────────────────────┘`

The user can immediately browse or search.

I prefer this over a completely empty landing page because visitors may be unfamiliar with the fictional dataset.

## 11.2 No matching companies

Plain text

`┌─────────────────────────────────────────────────────┐ │ │ │ ⌕ │ │ │ │ No companies found │ │ │ │ We couldn't find a match for “xyzabc”. │ │ │ │ Check the spelling or try a shorter name. │ │ You can also search by previous name or CIN. │ │ │ │ [ Clear search ] │ │ │ └─────────────────────────────────────────────────────┘`

A small outline search icon is sufficient. No large decorative illustration is necessary.

## 11.3 No results due to filters

Suppose the user searches for Manthan Logistics and selects Delhi.

The CSV contains seven matching name-prefix records, none in Delhi.

Plain text

`┌─────────────────────────────────────────────────────┐ │ │ │ No matches with these filters │ │ │ │ 7 companies match “Manthan Logistics” │ │ outside your selected filters. │ │ │ │ [ Clear filters ] │ │ │ └─────────────────────────────────────────────────────┘`

This is more helpful than a generic no-results message.

## 11.4 Very long input

For input exceeding 200 characters:

Plain text

`[ ⌕ Extremely long company name or pasted text... × ] Please shorten your search to 200 characters or fewer.`

-   Keep the search field within the page width.
-   Preserve the input so the user can edit it.
-   Avoid expensive fuzzy matching.
-   Avoid repeating an enormous query inside headings.
-   Provide a clear recovery action.

## 11.5 Loading and error states

While the CSV is loading, we can show a small number of skeleton result rows if loading takes long enough to be noticeable.

If loading fails:

> **We couldn't load the company directory.**
> 
> Please try again.
> 
> **Retry**

A data-loading error should never be presented as zero matching companies.

* * *

# 12\. Final design system

## 12.1 Colour palette

| Purpose | Colour |
| --- | --- |
| FileSure brand purple | #A860B9 |
| Accessible primary button purple | #864296 |
| Button hover | #713780 |
| Selected filter background | #FAF5FC |
| Search match highlight | #F3E8F7 |
| Primary text | #172033 |
| Secondary text | #526071 |
| Page background | #FFFFFF |
| Table header background | #F8F9FB |
| Borders | #E5E7EB |
| Error text | #B91C1C |

### Why use a darker purple for buttons?

The existing FileSure purple is suitable for branding and decorative accents. A slightly darker shade improves contrast for small white button labels.

We will verify the final colour combinations during accessibility testing.

## 12.2 Typography

**Primary font — Geist**

| Element | Desktop | Mobile | Weight |
| --- | --- | --- | --- |
| Page heading | 32px | 26px | 650 |
| Supporting text | 16px | 14px | 400 |
| Search input | 16px | 16px | 400 |
| Result count | 16px | 15px | 600 |
| Company name | 15px | 16px | 600 |
| CIN | 13px | 13px | 400 |
| Metadata | 14px | 14px | 400 |
| Status badge | 12px | 12px | 500 |
| Table headings | 13px | —   | 500 |

For CINs, we can use Geist Mono.

## 12.3 Spacing

| Element | Spacing |
| --- | --- |
| Desktop maximum content width | 1200px |
| Desktop horizontal padding | 32px |
| Tablet horizontal padding | 24px |
| Mobile horizontal padding | 16px |
| Major section gap | 32px |
| Component gap | 16px |
| Related information gap | 8px |
| Table row padding | 16px |
| Mobile card padding | 16px |
| Border radius | 8–12px |

## 12.4 Icons

Use consistent outline icons from Lucide.

| Action | Icon |
| --- | --- |
| Search | Search |
| Clear | X   |
| Copy CIN | Copy |
| Copy confirmation | Check |
| Dropdown | ChevronDown |
| Pagination | ChevronLeft / ChevronRight |
| No results | SearchX |
| Warning | CircleAlert |

We will avoid decorative icons that provide no additional meaning.

* * *

# 13\. Responsive breakpoints

| Screen width | Layout |
| --- | --- |
| 1200px and above | Full five-column table |
| 1024–1199px | Compact five-column table |
| 768–1023px | Responsive company cards with aligned metadata |
| 480–767px | Full-width mobile cards |
| 320–479px | Compact mobile cards with adaptive filters |

These are initial design breakpoints. We will verify them against the longest company names, full CINs and the Under Liquidation badge.

* * *

# 14\. Interactions and accessibility

We should make the project feel polished through subtle, useful interactions.

| Interaction | Behaviour |
| --- | --- |
| Search focus | Purple focus ring |
| Button hover | Slightly darker purple |
| Result row hover | Subtle background change |
| Copy CIN | Checkmark and confirmation |
| Filter change | Immediate result update |
| Clear search | Return focus to search input |
| Keyboard navigation | Logical tab order |
| Escape | Close open menus |
| Enter | Confirm search |
| Browser refresh | Preserve search and filters |
| Browser back | Restore meaningful previous search state |

Additional accessibility requirements:

-   Proper input labels.
-   Semantic headings and table structure.
-   Screen-reader announcements for result counts.
-   Accessible names for icon-only buttons.
-   Minimum 44px mobile touch targets where practical.
-   Visible keyboard focus.
-   High-contrast text.
-   No information communicated exclusively through colour.

Animations should be limited to subtle transitions, approximately 150–200ms.

* * *

# 15\. Features I recommend avoiding

I want to challenge a common direction for assignments like this. Adding more visual elements can make a project look impressive in a screenshot while making the actual search harder to use.

| Feature | Recommendation |
| --- | --- |
| Large gradient hero banner | Avoid |
| Dashboard statistics cards | Avoid |
| Charts of company statuses | Avoid |
| Dark mode | Defer |
| Search suggestions overlapping results | Avoid initially |
| Company logos invented from names | Avoid |
| Fake company detail pages | Avoid |
| Authentication | Avoid |
| AI chatbot | Avoid |
| Large sidebar filters | Avoid |
| Infinite scrolling | Avoid |
| Unnecessary loading animations | Avoid |

We should also avoid making every company row appear clickable when there is no additional information to show. The complete record is already available in the result.

* * *

# 16\. What will differentiate our submission?

These are the five features I would prioritise when demonstrating the project to FileSure.

### 1\. Explainable previous-name search

Searching for an old company name reveals the current company and explains the match.

### 2\. Accurate duplicate identification

The two Active Manthan Logistics companies in Telangana can be distinguished immediately through their CINs, incorporation dates and capital.

### 3\. Context-aware filters

The available counts change according to the user's search and other selected filters.

### 4\. Responsible CIN matching

An incorrect company number receives a clear suggestion and verification warning.

### 5\. Useful recovery states

The page distinguishes between:

-   No matching companies.
-   Companies excluded by filters.
-   A potentially incorrect CIN.
-   Excessive input length.
-   A dataset loading failure.

These features demonstrate product judgement alongside engineering ability.

* * *

# 17\. Final design decisions

| Decision | Final recommendation |
| --- | --- |
| Design style | Clean, professional, FileSure-inspired |
| Primary branding | Purple |
| Font | Geist and Geist Mono |
| Desktop results | Five-column responsive table |
| Mobile results | Individual company cards |
| Search | Instant results with Search button |
| Autocomplete | Defer |
| Default view | All 600 companies |
| Example searches | Three real dataset examples |
| State filter | Visible dropdown |
| Status filter | Visible dropdown |
| Filter counts | Dynamic |
| Pagination | 25 records per page |
| Sorting | Relevance, name, date and capital |
| Previous-name matching | Highlighted with explanation |
| CIN | Visible and copyable |
| Currency | Exact Indian number formatting |
| URL state | Shareable search and filters |
| Dataset disclosure | Clearly labelled sample data |

* * *

# 18\. Recommended next step

Before beginning development, I recommend one additional design step.

**Phase 2.5 — High-fidelity visual mockups**

We can create visual previews of:

1.  **Desktop initial page** — empty search with the company directory.
2.  **Desktop search results** — Manthan Logistics with similar companies.
3.  **Mobile interface** — responsive company cards and filters.
4.  **Previous-name and no-results states** — demonstrating how exceptional cases look.

This will let us evaluate the actual visual appearance, colours, spacing and hierarchy before committing to an implementation.

We can then use the approved designs as our visual reference throughout development.

* * *

## Project progress

| Phase | Status |
| --- | --- |
| Phase 1 — Requirements and dataset analysis | ✅ Completed |
| Phase 2 — Existing FileSure website review | ✅ Completed |
| Phase 2 — Desktop and mobile UX specification | ✅ Completed |
| Phase 2.5 — Visual mockups | Proposed next |
| Phase 3 — Project setup | Pending |
| Phase 4 — Data processing | Pending |
| Phase 5 — Search engine | Pending |
| Phase 6 — UI development | Pending |
| Phase 7 onward — Integration, testing and deployment | Pending |

**My recommendation is to visualise the proposed design next, review it together, and then start coding.** This gives us a clear design target and reduces unnecessary redesign during development.

Let's move to next phase , Create high-fidelity visual mockups for desktop and mobile, including the initial page, search results, previous-name matches and no-results state. I want to review the design before we start coding.

Worked for 5m 1s

I’ll use the imagegen skill to create desktop and mobile previews for all four states. I’ll check the mockups against the CSV and flag any visual or data inconsistencies before you review them. No application code will be written.

![Generated image 1](https://chatgpt.com/backend-api/wham/shared_threads/cx_6b36754b61c08191bc835d39f9973fac/assets/asset-1)![Generated image 2](https://chatgpt.com/backend-api/wham/shared_threads/cx_6b36754b61c08191bc835d39f9973fac/assets/asset-2)

The filtered results and previous-name previews are ready. I used the two Active Manthan Logistics records in Telangana so you can compare how each layout handles identical names. The CSV confirms that only one of the two previously used the Harbourly Electricals name.

![Generated image 1](https://chatgpt.com/backend-api/wham/shared_threads/cx_6b36754b61c08191bc835d39f9973fac/assets/asset-3)![Generated image 2](https://chatgpt.com/backend-api/wham/shared_threads/cx_6b36754b61c08191bc835d39f9973fac/assets/asset-4)

All four pairs are ready. I noticed the initial preview shows a clear button in an empty field, and the logo varies slightly between images. I’ll save the previews together for review and call out those details in the design notes.

# Phase 2.5 — High-fidelity visual mockups

I've created four visual mockups covering **eight interface views**, with desktop and mobile presented side by side for easy comparison.

They follow FileSure's purple branding, typography direction and existing search experience, using company records from your CSV.

## 1\. Initial page

![Desktop and mobile initial page](https://chatgpt.com/backend-api/wham/shared_threads/cx_6b36754b61c08191bc835d39f9973fac/assets/asset-5)

-   Prominent search input.
-   Clickable example searches.
-   Visible state and status filters.
-   All 600 companies available to browse.
-   Alphabetical ordering by default.

## 2\. Search results with filters

![Desktop and mobile filtered search results](https://chatgpt.com/backend-api/wham/shared_threads/cx_6b36754b61c08191bc835d39f9973fac/assets/asset-6)

This demonstrates a particularly important dataset challenge. Both companies have identical registered names, states and statuses.

Users can distinguish them through their CINs, previous names, incorporation dates and paid-up capital.

## 3\. Previous-name matches

![Desktop and mobile previous-name search](https://chatgpt.com/backend-api/wham/shared_threads/cx_6b36754b61c08191bc835d39f9973fac/assets/asset-7)

This is my favourite part of the design.

Searching for **Harbourly Electricals** reveals Manthan Logistics Private Limited, with the matching former name highlighted and an explicit explanation.

The user immediately understands why this company appeared.

## 4\. No-results state

![Desktop and mobile no-results state](https://chatgpt.com/backend-api/wham/shared_threads/cx_6b36754b61c08191bc835d39f9973fac/assets/asset-8)

-   Clear explanation of what happened.
-   Original query remains editable.
-   Helpful search suggestions.
-   Clear search action.
-   Filters remain accessible.

* * *

## My design review

I would retain the overall direction, with a few refinements before implementation.

| Element | Recommendation |
| --- | --- |
| Purple branding | Keep |
| Desktop table | Keep |
| Mobile cards | Keep |
| Previous-name highlighting | Keep |
| Search heading | Reduce slightly to give results more space |
| Company name highlighting | Highlight only matching words |
| Mobile spacing | Increase slightly for comfortable reading |
| Empty search input | Hide the unnecessary clear icon |
| Logo | Use one consistent, accurate brand treatment |
| Pagination | Add below the results when needed |

These are AI-generated static previews. Some logo details, typography and spacing vary between images. We will standardise them during implementation and use the CSV directly for all displayed values.

## Saved design files

All four PNG mockups and the generation prompts are saved in the design-review folder.

They were generated using the built-in image generation tool. The original prompts are also available for reference.

**No application code has been written.**

* * *

## Before we proceed to coding

I'd like your feedback on three decisions:

1.  **Overall appearance** — Are you happy with this clean purple-and-white direction, or would you prefer something more premium and contemporary?
2.  **Search section** — Do you like the large centred heading, or should we make it more compact to display additional results?
3.  **Results layout** — Are you comfortable with the desktop table and mobile cards?

My recommendation is to keep this design direction, make the search section slightly more compact, and refine the typography and spacing during development.

okay i think its good to kept it simple and we can move to new phase.

Worked for 12m 3s

I’ll start Phase 3 with a simple React and TypeScript setup, then verify the build, tests and local preview. I’ll keep the approved mockups intact.

Edited 2 files+38\-0

.gitignore.gitignore+6\-0package.jsonpackage.json+32\-0

Your machine has Node 20.18, so I selected compatible build tools without changing your system installation. The npm registry connection has been unreliable. I’ll check the local cache while the install runs.

Edited 7 files+106\-0

index.htmlindex.html+12\-0src/App.tsxsrc/App.tsx+30\-0src/index.csssrc/index.css+20\-0Show 4 more files

The project now has a responsive header, the approved typography and colours, and a test for the sample-data label and search guidance. npm is downloading dependencies. I’ve kept the search controls out of this first preview until they can return real records.

Edited README.md+19\-0

The dependency downloads are taking several minutes, but npm is still receiving packages. I’ve added a short README with the setup and verification commands, and I’ll run those checks once installation finishes.

The first test passed, but the build caught a missing Geist stylesheet and npm flagged five issues in the test dependencies. I’ll correct the font import, upgrade Vitest and use React’s built-in rendering for the page-shell test. That removes the need for a simulated browser at this stage.

Edited 4 files+8\-11

package.jsonpackage.json+1\-3src/index.csssrc/index.css+1\-1tests/App.test.tsxtests/App.test.tsx+5\-5Show 1 more file

npm now reports zero vulnerabilities. I’ll finish by checking the production bundle, the test result and whether the local preview serves the compiled page.

## Phase 3 completed — Project setup ✅

The project foundation is ready, following our approved simple design.

### What's configured

-   React, TypeScript and Vite
-   Tailwind CSS with FileSure-inspired colours
-   Geist typography and Lucide icons
-   Responsive header and page heading
-   CSV parsing dependency
-   Vitest testing environment
-   Local Git repository
-   Setup documentation

### Verification

| Check | Result |
| --- | --- |
| TypeScript compilation | ✅ Passed |
| Production build | ✅ Passed |
| Initial automated test | ✅ Passed |
| Local preview | ✅ Passed |
| Dependency audit | ✅ Zero reported vulnerabilities |

Your original CSV and design mockups remain unchanged.

## Next — Phase 4: Data processing

We'll now focus on:

1.  Importing all 600 company records.
2.  Defining TypeScript data types.
3.  Validating company numbers, dates and capital.
4.  Handling missing previous names.
5.  Preparing normalised searchable data.
6.  Testing against our Phase 1 findings.

The search engine and full results interface are still pending, as planned.

**We have a verified foundation ready for the data layer.**

ok got it , next phase

Worked for 3m 16s

I’ll build the CSV data layer and verify it against the Phase 1 findings, including duplicate names, missing previous names and company numbers. I’ll keep search ranking and filters for the next phase.

Edited 5 files+140\-0

.gitattributes.gitattributes+1\-0src/App.tsxsrc/App.tsx+32\-0src/data/companies.tssrc/data/companies.ts+60\-0Show 2 more files

The project copy matches the original CSV byte for byte. The loader now checks each record and keeps the registered names separate from their searchable versions. I’ll test the real dataset and malformed inputs, including duplicate CINs and invalid dates.

Edited tests/directory.test.ts+90\-0

Edited README.md+18\-2

The tests now cover the two identical Telangana records and all 53 former names that match a current name after normalization. TypeScript passed. I’m waiting for the production build and test run, then I’ll check that the preview serves the exact CSV.

## Phase 4 completed — Data processing ✅

The application now loads, validates and prepares all 600 companies for searching.

### What we implemented

-   CSV loading using Papa Parse.
-   TypeScript company data model.
-   Company number, date, status and capital validation.
-   Missing previous-name handling.
-   Search normalisation for abbreviations, punctuation and spacing.
-   Loading, error and retry states.
-   A reusable search index.

### Dataset verification

| Validation | Result |
| --- | --- |
| Companies loaded | 600 ✅ |
| Unique company numbers | 600 ✅ |
| Unique registered names | 424 ✅ |
| Companies with previous names | 90 ✅ |
| Missing previous names handled | 510 ✅ |
| States | 10 ✅ |
| Statuses | 4 ✅ |
| Original CSV preserved | Yes ✅ |

### Important engineering decision

We store the original company information alongside its searchable representation.

For example:

| Original input | Search representation |
| --- | --- |
| Manthan Logistics Pvt. Ltd. | manthan logistics private limited |
| Girnar Infra (India) Limited | girnar infra india limited |

This allows flexible searching while preserving registered company names for display.

### Quality checks

-   **17/17 automated tests passed.**
-   TypeScript compilation passed.
-   Production build passed.
-   Production preview served the exact original CSV.

* * *

## Next — Phase 5: Search engine

This is the most important technical phase of the project.

We will implement:

1.  Exact company-name and CIN matching.
2.  Previous-name matching.
3.  Partial and multi-word searching.
4.  Spelling mistake tolerance.
5.  Relevance ranking.
6.  Match explanations.
7.  Dataset-wide accuracy testing.

The data layer is complete. Search functionality and the full visual interface are still pending, as planned.

ok i have seen changes too , now do the next phase and then after certain phases we will do live preview to see also

Worked for 3m 18s

I’ll build and test the search engine in Phase 5. I’ll measure how well it handles typos, duplicate names and incorrect CINs, and save the live preview for when the interface is connected.

Edited 3 files+148\-2

src/search/distance.tssrc/search/distance.ts+28\-0src/search/normalize.tssrc/search/normalize.ts+8\-2src/search/searchCompanies.tssrc/search/searchCompanies.ts+112\-0

The first implementation ranks exact matches ahead of partial and spelling-based matches. It also records whether the current name, former name or CIN matched, so the interface can explain unexpected results. I’ll now test those rankings across the CSV.

Edited tests/search.test.ts+80\-0

All 31 tests passed, including retrieval of every registered and former name and all 600 missing-letter examples. I spotted one gap in the short-query logic. A single “L” could match “Limited” across the directory, so I’ll restrict very short searches to name prefixes and add a regression test.

Edited 3 files+42\-5

README.mdREADME.md+20\-2src/search/searchCompanies.tssrc/search/searchCompanies.ts+7\-3tests/search.test.tstests/search.test.ts+15\-0

## Phase 5 completed — Search engine ✅

The core search engine is implemented and independently tested.

### Search capabilities

| User input | Expected behaviour |
| --- | --- |
| Manthan Logistics | Finds all seven matching companies |
| Manthn Logistcs | Handles missing letters |
| Manthna Logistics | Handles swapped letters |
| Logistics Manthan | Handles reordered words |
| ManthanLogistics | Handles missing spaces |
| Manthan Logistics Pvt Ltd | Recognises abbreviations |
| Harbourly Electricals | Finds previous-name matches |
| 100000 | Finds matching registration numbers |
| U63241UP2023PTC100001 | Suggests a close CIN match |
| Zentora Textiles | Returns no matches |

### Search accuracy verification

| Automated check | Result |
| --- | --- |
| Exact CIN retrieval | 600/600 ✅ |
| Registered-name retrieval | 600/600 ✅ |
| Previous-name retrieval | 90/90 ✅ |
| Generated missing-letter cases | 600/600 ✅ |
| Generated incorrect final CIN digit cases | 600/600 ✅ |
| Total automated tests | 33/33 ✅ |
| Production build | Passed ✅ |

These results cover the tested scenarios. Arbitrary spelling mistakes may still require further refinement.

### One improvement discovered during testing

Searching for a single L could match every company ending in Limited. I corrected this by restricting one- and two-character searches to name prefixes.

The engine also records why each result matched, allowing us to display previous-name and spelling-match explanations during UI development.

### Project progress

| Phase | Status |
| --- | --- |
| 1\\. Dataset analysis | ✅   |
| 2\\. UI/UX planning | ✅   |
| 2.5. Visual mockups | ✅   |
| 3\\. Project setup | ✅   |
| 4\\. Data processing | ✅   |
| 5\\. Search engine | ✅   |
| 6\\. User interface | Next |
| 7\\. Integration and filters | Pending |
| 8\\. Live preview and refinement | Pending |

**I recommend our first interactive live preview after Phase 7.** By then, we can actually search companies, apply filters, inspect results and compare the working website against our approved mockups.

The search engine is currently independent of the visible interface, so there are no new visual changes yet.

ok got the changes now next

Worked for 3m 14s

I’ll build Phase 6 from the approved mockups, with a search bar, visible filters, a desktop table and mobile cards. I’ll use the real directory records and keep the live walkthrough for after Phase 7.

Edited 2 files+99\-2

src/App.tsxsrc/App.tsx+3\-2src/CompanyTable.tsxsrc/CompanyTable.tsx+96\-0

The desktop table and mobile cards now share the same company records and formatting. I’ve added copyable CINs, previous-name highlights and a warning for close CIN matches. I’ll connect the controls to the search engine so the page is usable before the live review.

Edited src/DirectoryView.tsx+123\-0

Edited 2 files+45\-2

src/DirectoryView.tsxsrc/DirectoryView.tsx+2\-2src/index.csssrc/index.css+43\-0

The production build passed. Search, state and status filters, sorting and pagination now work together in local page state. I’ll check the rendered output against the CSV, including whether former-name matches and uncertain CINs carry the right labels.

Edited 2 files+46\-3

README.mdREADME.md+4\-3tests/DirectoryView.test.tsxtests/DirectoryView.test.tsx+42\-0

## Phase 6 completed — User interface ✅

The website now has a functional interface based on our approved mockups.

### What's implemented

-   FileSure-inspired purple branding and Geist typography.
-   Live search with example queries.
-   State and status dropdowns.
-   Desktop results table and responsive mobile cards.
-   Colour-coded status badges.
-   Copyable CINs.
-   Previous-name highlighting and spelling-match explanations.
-   Sorting and pagination with 25 records per page.
-   No-results messages and long-input validation.

I also connected the search engine to the interface so the controls already work with the actual 600 companies.

### Verification

| Check | Result |
| --- | --- |
| Automated tests | 36/36 passed |
| TypeScript compilation | ✅ Passed |
| Production build | ✅ Passed |
| Browser visual review | Pending |

### Next — Phase 7: Integration and refinement

We'll complete:

-   Dynamic filter counts.
-   Shareable search URLs.
-   Search persistence after refreshing.
-   Browser back and forward navigation.
-   Keyboard interactions.
-   End-to-end interaction checks.

**After Phase 7, we'll open the live local preview together** and compare the working website against our approved mockups before making further design changes.

ok do phase 7

Worked for 6m 56s

I’ll finish Phase 7, then open the local preview for you. I’ll check filter counts, shared links, refresh, browser history and keyboard controls against the running site on desktop and mobile.

Edited src/directoryState.ts+68\-0

Edited 2 files+89\-42

src/DirectoryView.tsxsrc/DirectoryView.tsx+80\-39src/index.csssrc/index.css+9\-3

The filters now count matches using the other filter’s selection. I’ve also grouped keystrokes into one browser-history entry so Back returns to the previous search. I’ll test both behaviours and check that a copied URL restores the same results.

Edited 2 files+44\-1

README.mdREADME.md+5\-1tests/directoryState.test.tstests/directoryState.test.ts+39\-0

All 39 tests and the production build passed. I’ll use the computer-use skill to check the running page in the browser, including a narrow mobile layout, then leave the preview open for you.

## Phase 7 completed ✅

Your company search website is now ready for its first interactive review.

### Open the live local preview

I've also opened it in the browser for you.

### Features completed

-   Dynamic state and status filter counts.
-   Shareable search URLs and Copy Link button.
-   Search persistence after refreshing.
-   Browser back and forward navigation.
-   Sorting and pagination persistence.
-   Keyboard shortcuts — Ctrl + K, Enter and Escape.

### Verification

| Check | Result |
| --- | --- |
| Automated tests | 39/39 passed |
| Production build | ✅ Passed |
| Laptop layout | ✅ Verified |
| Mobile layouts | ✅ Verified |
| Browser history and refresh | ✅ Verified |
| Browser console errors | None observed |

### Try these searches

| Search | What to check |
| --- | --- |
| Manthan Logistics | Seven matching companies |
| Manthn Logistcs | Spelling correction |
| Harbourly Electricals | Previous-name matches |
| U63241UP2023PTC100000 | Exact CIN |
| Zentora Textiles | No-results state |

**My recommendation:** Spend a few minutes using the website yourself. Check the typography, spacing, search accuracy and overall experience.

This preview is currently local to your computer. Public deployment will come later.

We'll use your feedback for **Phase 8 — UI refinement and usability improvements.**

i have tried several example and i feel it is quite okay , like what we wanted to achieve , and for UI i think its good and simple spacing etc also from my pov its okay you can check once more and like for searching a word like mantn etc like if we skip 2 or more letters or incorrect then it not shows any result otherwise its okay

Worked for 5m 12s

I’ll reproduce mantn, check which other misspellings the current rules miss, and test a more forgiving approach against unrelated queries. I’ll also review the desktop and mobile spacing again.

Edited tests/search.test.ts+19\-0

Edited src/search/searchCompanies.ts+30\-4

I reproduced the issue. The old rule allowed one edit for a five-letter query, and mantn needs two to reach Manthan. The new fallback finds the same companies for both queries, and mantn logstcs returns all seven Manthan Logistics records. I’ll check more names across the dataset before refreshing the preview.

Edited 3 files+38\-19

README.mdREADME.md+5\-0src/search/searchCompanies.tssrc/search/searchCompanies.ts+23\-19tests/search.test.tstests/search.test.ts+10\-0

All 47 tests passed, including a two-letter omission check across all 25 distinct company prefixes. The production build passed too. I’ll use the computer-use skill to check mantn in the live preview and review the layout at laptop and phone widths.

## Phase 8 — Search refinement completed ✅

Your observation helped identify a genuine limitation. The previous search rules were too strict for shorter misspelled names.

I've improved the search engine and updated the live preview.

### Try these examples now

| Search | Result |
| --- | --- |
| mantn | 33 matching companies |
| mnthn | Finds Manthan companies |
| mntn | Handles three missing letters |
| manxxan | Handles two incorrect letters |
| mantn logstcs | All seven Manthan Logistics companies |

**Try the improved search here**

### How I improved it

The search engine now performs a second, more forgiving search when the normal search returns nothing. This helps recover multiple spelling mistakes while reducing irrelevant results.

CIN matching remains deliberately stricter because accuracy matters when identifying legal entities.

### UI review

I checked the laptop and mobile layouts again. The spacing, readability and overall simplicity look good. I recommend keeping the current design unchanged.

### Verification

-   ✅ 47/47 automated tests passed.
-   ✅ Two-letter omission tests across all 25 company prefixes passed.
-   ✅ Production build passed.
-   ✅ Updated search verified in the browser.
-   ✅ No horizontal overflow observed at the tested widths.

Some heavily misspelled queries may still return no results, which is intentional when confidence is too low.

* * *

**Next phase — Phase 9: Quality assurance and performance testing.**

We'll thoroughly test the application, identify remaining bugs, check accessibility and measure search performance before preparing it for deployment.

im just doubtfull i mean we have done right thing or we are doing more like for mann also it is showing result , im not sure what you think i think for mann also it is showing result is not a bad thing or our application is too much?

Worked for 1m 44s

I’ll check exactly what mann returns and compare it with a few unrelated short words. That should tell us whether the search is helpful or too permissive.

I think we're in a good position, although we're approaching the point where making search more forgiving could hurt accuracy.

I tested your concern against the actual search engine.

| Search | Results |
| --- | --- |
| Manthan | 33  |
| mantn | 33  |
| mann | 33  |
| mann logistics | 7   |
| main | 0   |
| moon | 0   |
| mango | 0   |
| many | 0   |
| mnnn | 0   |

All 33 results for mann genuinely contain Manthan in their current or previous name.

### My recommendation

**Keep the current matching behaviour, but don't increase the tolerance further.**

I would make one small UX improvement. When the search engine makes a less certain match, display a message above the results.

> Showing close matches for **“mann”**  
> Did you mean **Manthan**?

The suggested correction would be clickable.

This gives users control and makes the search engine's reasoning transparent.

For an application used by CAs and lawyers, returning a possible match is helpful as long as we clearly communicate the uncertainty.

I haven't changed any code yet. I think this is a good point to stop expanding the search algorithm and focus on quality assurance.

yes i liked your imprvoment , its good

Worked for 1m 53s

I’ll add the clickable “Did you mean Manthan?” prompt and keep the matching rules unchanged. I’ll also check that the prompt stays out of the way for exact matches, ambiguous suggestions and CIN searches.

Edited 4 files+42\-8

src/CompanyTable.tsxsrc/CompanyTable.tsx+4\-4src/DirectoryView.tsxsrc/DirectoryView.tsx+11\-2src/search/searchCompanies.tssrc/search/searchCompanies.ts+13\-1Show 1 more file

All 49 tests and the build passed. I’ll check the click in the local preview to confirm that it updates the query, keeps the filters and removes the suggestion.

Implemented the **“Did you mean?”** improvement. ✅

Searching for mann now displays:

> Showing close matches for “mann”. Did you mean **Manthan**?

Clicking **Manthan** corrects the query while preserving selected filters. Suggestions appear only when the matching results agree on a correction.

Try the updated search

-   All 49 automated tests passed.
-   Production build passed.
-   Clickable correction verified in the browser.
-   Existing search accuracy and tolerance remain unchanged.

We're ready for **Phase 9 — Quality assurance and performance testing.**

okay now better

Great! We'll keep the current design and search behaviour.

**Phase 8 is complete.** ✅

Next is **Phase 9 — Quality assurance and performance testing**, where we'll check for remaining bugs, accessibility issues, mobile responsiveness, search accuracy and performance before deployment.

ok

Worked for 6m 28s

I’ll start Phase 9 by running the full test suite and measuring search performance. I’ll also use the computer-use skill to check the running page for accessibility, mobile layout and interaction issues, then fix and retest anything I find.

I’m adding repeatable browser checks for the flows we’ve reviewed manually, including typo correction, empty results and restoring filters. I’ll measure search time separately from page rendering so the numbers are clear.

Edited 3 files+104\-0

.gitignore.gitignore+2\-0e2e/directory.e2e.tse2e/directory.e2e.ts+85\-0playwright.config.tsplaywright.config.ts+17\-0

The existing 49 tests passed. I’ve added browser tests that walk all 24 pages, check recovery from a failed CSV request and look for overflow at eight screen widths. The browser-test dependencies are still downloading.

Edited scripts/benchmark.mjs+38\-0

Edited 2 files+4\-2

package.jsonpackage.json+3\-1tsconfig.jsontsconfig.json+1\-1

The browser checks found 600 unique CINs across 24 pages, and all eight widths passed the overflow check. The accessibility scans reported no violations in the tested views. I did find one confusing state in the code. Overlong input shows “0 companies” even though the search didn’t run. I’ll fix that and add a regression check.

Edited 2 files+24\-5

e2e/directory.e2e.tse2e/directory.e2e.ts+16\-0src/DirectoryView.tsxsrc/DirectoryView.tsx+8\-5

Edited README.md+17\-0

## Phase 9 completed — Quality assurance and performance ✅

The application passed all **57 automated tests**, including eight new end-to-end browser tests.

### 1\. Quality assurance results

| Check | Result |
| --- | --- |
| Unit and integration tests | 49/49 passed |
| Browser tests | 8/8 passed |
| All 600 companies across 24 pages | Verified |
| Keyboard navigation | Passed |
| Previous-name matching | Passed |
| Incorrect CIN warnings | Passed |
| Browser history and filters | Passed |
| CSV loading failure and retry | Passed |
| Production build | Passed |
| Dependency audit | 0 reported vulnerabilities |

### 2\. Search performance

I measured each query 100 times after warm-up.

| Search | Median time |
| --- | --- |
| Empty search | 1.30 ms |
| Manthan Logistics | 1.33 ms |
| Aarohan Foods Pvt Ltd | 1.20 ms |
| mann | 2.67 ms |
| mantn logstcs | 2.62 ms |
| Exact CIN | 0.02 ms |
| Incorrect CIN | 3.83 ms |
| No matching company | 2.78 ms |

Our original target was under 50 ms. Every tested query comfortably met that target for search and filtering computation. These measurements exclude browser rendering and network time.

### 3\. Responsive design and accessibility

-   Eight screen widths tested, from 320px to 1920px.
-   No horizontal overflow detected in the tested scenarios.
-   Automated accessibility scans reported zero violations across six tested views.

Manual screen-reader testing and Lighthouse scoring remain unverified.

### 4\. Issue discovered and fixed

Previously, entering more than 200 characters displayed both a validation warning and “0 companies”.

That was misleading because the search hadn't actually run.

The application now displays the validation warning without misleading result counts. I added a regression test for this behaviour.

* * *

## Project progress

| Phase | Status |
| --- | --- |
| 1–5. Planning, architecture and search engine | ✅ Completed |
| 6–8. Interface, integration and refinement | ✅ Completed |
| 9\\. Quality assurance and performance | ✅ Completed |
| 10\\. Documentation and repository preparation | Next |
| 11\\. GitHub and public deployment | Pending |
| 12\\. AI chat exports and video preparation | Pending |

**My assessment:** The core application is ready for the next phase. I wouldn't add more features at this point.

Our next priority should be preparing a professional GitHub repository, documenting our engineering decisions and ensuring the submission requirements are fully covered.

ok moving to next phase doing github pushing and all

Worked

I’ll check the local Git history and GitHub sign-in, prepare the README, and review exactly what would become public before pushing. I’ll keep the original chat-export requirement separate from the project documentation.

The project has no commits or GitHub remote yet. I’ll use the plugin-management skill to check for a GitHub connection and verify the account available through Git. I’ll keep your personal email out of the public commit.

GitHub rejected the saved sign-in for Manan024. The GitHub connector doesn’t offer repository creation here, so I’ll start Git Credential Manager’s browser sign-in and continue preparing the files locally.

GitHub rejected the saved login. Please complete the GitHub sign-in in the browser window Git Credential Manager opened for **Manan024**. Don’t send any password, token or code here. I’ll continue preparing the project while you sign in.

Worked

GitHub accepted the refreshed sign-in, and I created [Manan024/filesure-company-search](https://github.com/Manan024/filesure-company-search). No further sign-in is needed. I’ll use GitHub Pages for the public demo and configure the deployment to run the tests before publishing.

Edited 2 files+95\-3

.github/workflows/pages.yml.github/workflows/pages.yml+45\-0README.mdREADME.md+50\-3

The 29 reviewed files are on GitHub in commit d7f72c5. I excluded local design previews, build output and test artifacts. I’ll check the deployment and verify that the public site serves the app and the original CSV without signing in.

## Phase 10 & 11 completed — GitHub and deployment ✅

**Your project is now publicly live!**

### 🌐 [Open the live website](https://manan024.github.io/filesure-company-search/)

### 💻 [View the public GitHub repository](https://github.com/Manan024/filesure-company-search)

### Verification

| Check | Status |
| --- | --- |
| Public GitHub repository | ✅   |
| All project code pushed | ✅   |
| Professional README | ✅   |
| GitHub Actions workflow | ✅   |
| Automated tests on GitHub | ✅   |
| Production deployment | ✅   |
| Public access without signing in | ✅   |
| Original CSV integrity | ✅   |

Future pushes to main will automatically run the tests, build the application and deploy it to GitHub Pages.

### Try the public website

-   [Spelling correction — mann](https://manan024.github.io/filesure-company-search/?q=mann)
-   [Duplicate company names](https://manan024.github.io/filesure-company-search/?q=Manthan+Logistics&state=Telangana&status=Active)
-   [Previous-name search](https://manan024.github.io/filesure-company-search/?q=Harbourly+Electricals)

* * *

## Remaining submission requirements

| Deliverable | Status |
| --- | --- |
| Live website | ✅ Completed |
| Public GitHub repository | ✅ Completed |
| Original AI chat exports | ⏳ Pending |
| Project demonstration video | ⏳ Pending |

**The next phase is submission preparation.** We need to export our genuine, unedited Codex conversation into the ai-chats folder and prepare your five-minute demonstration video.

Both are mandatory for the assignment to be reviewed.

ok have checked the web app we have hosted on github.io only live and i have checked on android too its wokring good i want you to update readme remove ai assistance at last i feel otheriwse all good once again check readme and update it

Worked for 55s

I’ll review the README against the live app and project files, remove the closing AI assistance section, and push the documentation update to GitHub.

Edited README.md+23\-25

Updated the [GitHub README](https://github.com/Manan024/filesure-company-search#readme) and pushed the changes successfully. ✅

-   Removed the **AI assistance** section.
-   Improved the project introduction and readability.
-   Organised usage instructions into clear bullet points.
-   Reviewed the technical documentation and verified repository links.
-   Confirmed the live website remains accessible.

The application code and UI are unchanged.

**Next up:** Original AI chat exports and the demonstration video for your final submission.

ok so our project is ready and live , these chat link also i will copy and

Yes, the website and GitHub repository are ready. ✅

### Final submission checklist

| Requirement | Status |
| --- | --- |
| [Live website](https://manan024.github.io/filesure-company-search/) | ✅ Ready |
| [Public GitHub repository](https://github.com/Manan024/filesure-company-search) | ✅ Ready |
| AI chat share link | You'll copy it |
| Original AI chat Markdown export | Pending |
| 5-minute demonstration video | Pending |

**Important:** The chat share link alone is insufficient. FileSure also requires the complete, unedited conversation exported as a .md file inside the ai-chats folder in your GitHub repository.

Once you have exported the conversation, we can add it to GitHub and prepare your video presentation, including what to demonstrate, how to explain the search algorithm and how to discuss your AI-assisted development process.