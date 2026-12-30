# @zarakeye/react-table : A React table component implemented in TypeScript
> Formerly published as `react-ts-tab-lib`.

    A small TypeScript library developed for React rendering a generic table of selected properties of typed entries. It allows to customize the displayed name of every property as column header and how its value is rendered. A search bar allows to look for some occurrence of its input in entries.

**Live demo: [tablelib.stephanebazze.fr](https://tablelib.stephanebazze.fr)**

## Installation

    **@zarakeye/react-table** requires react 19 and can be used in your project by running the following command at the root of your project:

```bash
npm install @zarakeye/react-table
```

The component is styled with **Tailwind CSS** classes, its defaults included (alternating rows, hover…). Your Tailwind build must therefore scan the library, otherwise those classes are never generated:

- **Tailwind v4** — in the CSS file that imports Tailwind (adjust the path to where `node_modules` is):

```css
@import 'tailwindcss';
@source '../node_modules/@zarakeye/react-table/dist';
```

- **Tailwind v3** — in `tailwind.config.js`, add `'./node_modules/@zarakeye/react-table/dist/**/*.js'` to `content`.

The library ships no stylesheet of its own.

## Basic usage

    Start by importing the `Table` component and the prop type `Columns`  from the library.

Then, create an `Columns` array to define which properties you want to diplay and their types, and a second array containing your typed entries.

Let's say we're working on entries of type `User` : here is a basic usage of our library:

```ts
import { Table } from '@zarakeye/react-table'
import type { Column } from '@zarakeye/react-table'

interface User {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    phone: number;
}

function App(): JSX.Element {
    const columns: Column<User>[] = [
        {
            property: 'firstName',
            type: 'string'
        },
        {
            property: 'lastName',
            type: 'string'
        },
        {  
            property: 'phone',
            type: 'number'
        }
    ]

    const rows: User[] = [
        {
            id: 1,
            firstName: "John",
            lastName: "Doe",
            email: "john.doe@email.com",
            phone: 1234567890,
        },
        ...........
        ...........
        {
            id: 108,
            firstName: "Tony",
            lastName: "Stark",
            email: "tony.stark@starkindustry.com",
            phone: 1356445656
        }
    }

    const tableProps: TableProps<User> {
        columns,
        rows
    }

    return (
        <main>
            <Table
                columns={columns}
                rows={rows}
            />
        </main>
    )
}


export default App;
```

![Desciption](/public/basic_usage.jpg)

> By default, entries are ordered on the first column in ascending order, so in alphabetic order as firstName is a string.

## Use cases

### To display data loaded or refreshed after the first render

`rows` can change at any time: the table always reflects the latest array it receives. Data fetched asynchronously, refetched after a creation or a deletion, or filtered by the parent is displayed as soon as it arrives, with no `key` trick and no remount. The active order, the search input and the selected range are kept, and the current page is brought back into range if the list gets shorter.

```tsx
const { data } = useQuery({ queryKey: ['users'], queryFn: fetchUsers });

<Table<User> columns={columns} rows={data ?? []} />
```

> Before 1.9.5, `rows` was only read on the first render: updates were ignored unless the component was remounted (for example with `key={dataUpdatedAt}`). That workaround is no longer needed and can be removed.

### To search entries

The search bar matches its input, case-insensitively, against the values of the **displayed columns** only. The search applies to rows received later as well, and its results follow the active order.

### To change the default order

    Add a `defaultOrder` prop to precise the property and the order. Let's define lastName and descending order :

```ts
<Table
    columns={columns}
    rows={rows}
    defaultOrder={{
        property: 'lastName',
        order: 'asc'
    }}
/>
```

![Description](/public/change_default_order.jpg)

### To toggle the order between ascending and descending order :

     Just click on the header of the column.

### To customize how the value of a property is rendered :

    For example, let's imagine that we want `lastName` values to be uppercased.

You have to define into its object in the `columns` array a `render` function as below :

```ts
const columns: Column<User>[] = [
    ...,
    {
        proprety: 'lastName',
        type: 'string',
        render: (value: string | number | null) => value && String(value).toUpperCase()
    },
    ...
]
```

### To customize texts

Add a `textContent` prop :

```ts
<Table
    columns
    defaultOrder={{
        property: 'lastName',
        order: 'asc'
    }}
    textContent={{
        searchLabel: 'Rechercher',
        sampleLabelPrefix: 'Affiche ',
        sampleLabelSuffix: ' employés par page',
        emptyTableText: 'Aucun employé',
        rangeInfoText: {
          showEntries_altText: 'Affichage des employés ',
          to_altText: ' à ',
          of_altText: ' sur ',
          entries_altText: ''
        },
        previousPageButtonLabel: 'Page précédente',
        nextPageButtonLabel: 'Page suivante'
      }}
/>
```

> `<mark>`*Note that you must respect this definition of custtomizeSampleInfoTextContent if you want to customize the message* `</mark>`

### To change the colors of a hovered row :

The whole row is highlighted when hovered (see [rows options](#rows-options)). To change its colors, pass Tailwind `group-hover:` classes:

```tsx
<Table
    ...
    styleClassNames={{
      rows: {
        hoverBackgroundColor: 'group-hover:bg-blue-100',
        hoverTextColor: 'group-hover:text-blue-950',
      }
    }}
/>
```

### To define a behaviour when you click on a row :

    Let's say we have a page `Profile` accessible at the route `/profile/:id` managed by react-router. We have to import the hook `useNavigate` from `react-router-dom` and define the handler of the event prop `onRowClick`

```ts
<Table
    ...
    onRowClick={
       (row: Employee | null) => {
           if (!row) return;
           navigate(`/profile/${row?.id}`);
       }
    }
/>
```

Rows then also work with the keyboard: Tab to reach one, Enter to open it.

### To use the table with the keyboard

Nothing to configure: Tab goes through the search field, the column headers and the pagination, and Enter activates them. The sorted column is announced to screen readers. Translate the button names with `previousPageButtonLabel` and `nextPageButtonLabel` (see [texts](#to-customize-texts)).

### To customize range options

    Give to the `rangeLengthOptions` prop an array of numbers representing the lengths available for sampling.

    The selector is only displayed when it is useful: when the table has more rows than the smallest option. With 3 rows and options starting at 10, every row already fits on one page, so the selector is hidden.

```ts
<Table
    ...
    rangeLengthOptions={[5, 12, 15, 25]}
/>
```

---

### To make the component more visually appealing and to respect the graphic charter of my page.

We recommend to use Tailwindcss to define the styles you want to apply to the component.

Look at the table of the API props below to know the options you have :

## API Props

In this section, we assume **User** is the type of data you are processing.

Class names satisfies Tailwiind.

| Props                  | DescriptionType                                              | Type                                | Properties                   | Property type           | Required | Default value                 |
| :--------------------- | ------------------------------------------------------------ | ----------------------------------- | ---------------------------- | ----------------------- | -------- | ----------------------------- |
| rows                   | Array of all the User entries you populate your table with; may change at any time, the table follows | User []                             |                              |                         | True     |                               |
| columns                | Array of which keys of User type you want for your columns   | Array(keyof User)                   |                              |                         | True     |                               |
| defaultOrder           | Object defining the column to order by default and the order |                                     |                              | ActiveOrderType `<T>` | False    |                               |
| textContent            | Obejct containing the customized texts                       |                                     |                              | TextContentType         | False    |                               |
| onRowHover()           | Function to customize a row hovering                         | (row: T\| null) => void;            |                              |                         | False    |                               |
| onRowClick()           |                                                              | (row: T\| null) => void;            |                              |                         | False    |                               |
| defaultSamplingOptions | Array of numbers defining samples length options             |                                     |                              |                         | False    | [10, 20, 50, 100]             |
| styleClassNames        | Object of type ClassNames you use to customize the rendering | Object of type **StyleClassNames** |                              |                         | False    |                               |
|                        |                                                              |                                     | tableBackgroundColor         | string                  | False    |                               |
|                        |                                                              |                                     | tableBorders                 | string                  | False    | 'border-4 border-gray-300'    |
|                        |                                                              |                                     | tablePaddings                | string                  | False    | 'px-[5px] pt-[5px] pb-[15px]' |
|                        |                                                              |                                     | tableMargins                 | string                  | False    |                               |
|                        |                                                              |                                     | tableRounded                 | string                  | False    | 'rounded-[23px]'              |
|                        |                                                              |                                     | tableHeaders                 | TableHeadersClassNames  | False    |                               |
|                        |                                                              |                                     | rangeOptionsAndSearchBarArea | string                  | False    | ''                            |
|                        |                                                              |                                     | rangeOptions                 | RangeOptionsClassNames  | False    |                               |
|                        |                                                              |                                     | searchBar                    | SearchBarClassNames     | False    |                               |
|                        |                                                              |                                     | sortIndicatorColor           | string                  | False    |                               |
|                        |                                                              |                                     | rows                         | RowsClassNames          | False    |                               |
|                        |                                                              |                                     | cells                        | string                  | False    |                               |
|                        |                                                              |                                     | pagination                   | PaginationClassNames    | False    |                               |

## tableHeaders options

| Option          | Description | Type    | Default value                         |
| --------------- | ----------- | ------- | ------------------------------------- |
| font            |             |         |                                       |
| backgroundColor |             | string  | 'bg-gray-800 hover:bg-gray-700'       |
| textColor       |             | string  | 'text-white'                          |
| borderY         |             | string  | 'border-y-4'                          |
| borderL         |             | string  | 'border-l-4'                          |
| borderR         |             | string  | 'border-r-4'                          |
| borderColor     |             |         | 'border-gray-300'                     |
| roundedL        |             | string  | 'rounded-tl-[20px] rounded-bl-[20px]' |
| roundedR        |             | string  | 'rounded-tr-[20px] rounded-br-[20px]' |
| padding         |             | string  | 'py-[5px]'                            |
| gap             |             | sttring | 'gap-2.5'                             |

## rangeOptions options

| Option                | Description | Type   | Default value                   |
| --------------------- | ----------- | ------ | ------------------------------- |
| buttonBackgroundColor |             | string | 'bg-gray-800 hover:bg-gray-700' |
| buttonText            |             | string | 'text-center text-white'        |
| buttonBorder          |             | string | 'border-4'                      |
| buttonRounded         |             | string | 'rounded-[20px]'                |
| buttonPadding         |             | string | 'px-[10px]'                     |
| menuBorder            |             | string | 'border-4'                      |
| menuBorderColor       |             | string | 'border-gray-300'               |
| menuRounded           |             | string | 'rounded-[20px]'                |
| menuPadding           |             | string | 'p-[10px]'                      |
| menuBackgroundColor   |             | string | 'bg-gray-800 hover:bg-gray-600' |

## searchBar options

| option               | Description | Type | Default value                           |
| -------------------- | ----------- | ---- | --------------------------------------- |
| inputPaddingX        |             |      | 'px-[10px]'                             |
| inputBackgroundColor |             |      | 'bg-white'                              |
| inputMarginL         |             |      | 'ml-[15px]'                             |
| inputBorder          |             |      | 'border-3'                              |
| inputBorderColor     |             |      | 'border-gray-300 hover:border-gray-400' |
| inputRounded         |             |      | 'rounded-[20px]'                        |
| inputFocusOutLine    |             |      | 'focus:outline-sky-400'                 |
| inputTextColor       |             |      | 'text-black'                            |

## rows options

| Option                 | Description | Type   | Default value |
| ---------------------- | ----------- | ------ | ------------- |
| oddRowBackgroundColor  | Background of odd rows | string | 'bg-gray-500' |
| evenRowBackgroundColor | Background of even rows | string | 'bg-gray-600' |
| hoverBackgroundColor   | Background of the hovered row (whole row) | string | 'group-hover:bg-gray-200' |
| hoverTextColor         | Text color of the hovered row (whole row) | string | 'group-hover:text-gray-900' |
| paddingX               | Horizontal padding of every cell | string | 'px-4' |
| paddingY               | Vertical padding of every cell | string | 'py-2' |
| paddingT               | Top padding of the "no data" row | string |               |
| height                 |             | string | 'h-[30px]'    |
| textColor              | Text color of the rows | string | 'text-white' |

By default, rows alternate two shades of gray with white text. The colors paint **each cell in full** (not just the text), and the rows touch each other, so the stripes are continuous. The **whole row** is highlighted when hovered: each row is a Tailwind `group`, so the hover classes use `group-hover:`. The default colors meet the WCAG AA contrast ratio (white on gray-500: 4.8:1; gray-900 on gray-200 when hovered). Rows get a pointer cursor when `onRowClick` is set.

## pagination options

| Option                     | Description | Type   | Default value       |
| -------------------------- | ----------- | ------ | ------------------- |
| paginationBlockHover       |             | string |                     |
| rounded                    |             | string | 'rounded-[20px]'    |
| border                     |             | string | 'border-2'          |
| buttonBorderColor          |             | string | 'border-gray-300'   |
| buttonBackgroundColor      |             | string | 'bg-gray-800'       |
| previousButtonPadding      |             | string | 'pl-[20px] pr-3'    |
| previousButtonRoundedL     |             | string | 'rounded-l-[20px]'  |
| nextButtonPadding          |             | string | 'pl-3 pr-[20px]'    |
| nextButtonRoundedR         |             | string | 'rounded-r-[20px]'  |
| buttonBackgroundColorHover |             | string | 'hover:bg-gray-500' |
| navButtonsColor            |             | string | '#fff'              |

## How it works, and why

[docs/evolution.md](https://github.com/zarakeye/react-table/blob/main/docs/evolution.md) (in French) explains how the implementation evolved: derived data instead of copied state, overridable default styles, stable keys, keyboard support.

## Changelog

### 1.13.0

- **Keyboard:** each header is now a real button: reach it with Tab, sort with Enter or Space. The focus stays where it is after sorting or changing page.
- **Keyboard:** with `onRowClick`, rows can be focused and opened with Enter.
- **Screen readers:** the sorted column is announced (`aria-sort`); invalid roles are gone; `previousPageButtonLabel` and `nextPageButtonLabel`, ignored until now, name the pagination buttons.
- **Pagination:** the previous and next buttons stay visible, dimmed, on the first and last pages.
- **Fixed:** the range selector shows the first of your `rangeLengthOptions` (it always said 10).
- **Fixed:** two tables can share a page (the search field ids no longer collide).
- **Performance:** rows are no longer rebuilt on every hover.
- **Removed:** the `id: …` tooltip on cells, and the `uuid` dependency.

If your tests look for the roles `nextButton` / `previousButton`, or for `Sort by …`, use the button names instead: `getByRole('button', { name: 'Next page' })`, or the column name.

### 1.12.0

- **Rows:** airier cells by default: `px-4 py-2` (was `px-[10px] py-[5px]`).
- **Rows:** new `paddingY` option, the vertical padding of every cell.

### 1.11.0

- **Rows:** background, text color and hover now paint the **whole cell** (`<td>`), instead of a box around its text; the gaps between rows are gone, so the stripes are continuous, even when a cell wraps on several lines. Cell content is left-aligned.
- **Rows:** `paddingX` now sets the horizontal padding of every cell (default `px-[10px]`).
- **Removed:** `rows.marginL` and `rows.marginR`, which had no effect on table cells.

### 1.10.2

- **Build:** the package now contains only the library (`dist/index.js`, ~25 kB) and its types (`dist/types`). Demo files, compiled tests and screenshots are no longer published, and the dependencies (`@heroui/*`, `@heroicons/react`, `uuid`) are no longer bundled a second time: your project installs them once.
- **Build:** `package.json` only declares files that exist (`types`, `exports`).

### 1.10.1

- **Fix:** the library no longer injects a global stylesheet. Its `!important` hover rule (light gray background, black text) overrode the default hover and the `hoverBackgroundColor` / `hoverTextColor` options.
- **Docs:** your Tailwind build must scan the library (`@source` with Tailwind v4, `content` with v3), see [Installation](#installation).
- **Demo:** the demo page compiles Tailwind again (it was published without styles).

### 1.10.0

- **Feature:** default row styles: alternating gray rows, white text, and a whole-row hover (`group-hover:`), with WCAG AA contrast. New `rows` options: `hoverBackgroundColor`, `hoverTextColor`.
- **Feature:** the range length selector is hidden when every row fits on the smallest page.
- **Feature:** pointer cursor on rows when `onRowClick` is set.

### 1.9.5

- **Fix:** the table now follows the `rows` prop after the first render (data loaded later, refetched, added or deleted). Displayed rows are derived from the props instead of being copied into state once.
- **Fix:** the search and the active order apply to rows received after the first render; search results are sorted.
- **Fix:** the current page is kept in range when the list gets shorter.
- **Fix:** `null` or `undefined` values no longer break the search or the sort.
- **Fix:** no more crash when measuring column widths on a table without rows.
- **Fix:** removed a `console.log` that ran on every render.
