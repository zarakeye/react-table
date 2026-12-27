import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { Column } from './Table';
import Table from './Table';

interface User {
  id: number;
  firstName: string;
  lastName: string;
  email: string;
  phone: number;
}

const columns: Column<User>[] = [
  {
    property: 'firstName',
    displayName: 'Prénom',
    type: 'string',
  },
  {
    property: 'lastName',
    displayName: 'Nom de famille',
    type: 'string',
  },
  {
    property: 'phone',
    displayName: 'Téléphone',
    type: 'string',
  },
];

const rows: User[] = [
  {
    id: 1,
    firstName: "John",
    lastName: "Doe",
    email: "john.doe@email.com",
    phone: 1234567890,
  },
  {
    id: 2,
    firstName: "Jane",
    lastName: "Smith",
    email: "jane.smith@email.com",
    phone: 9876543210
  },
  {
    id: 3,
    firstName: "Bob",
    lastName: "Johnson",
    email: "bob.johnson@email.com",
    phone: 5555555555
  },
  {
    id: 4,
    firstName: "Alice",
    lastName: "Williams",
    email: "alice.williams@email.com",
    phone: 1112223333
  },
  {
    id: 5,
    firstName: "Charlie",
    lastName: "Brown",
    email: "charlie.brown@email.com",
    phone: 4445556666
  },
  {
    id: 6,
    firstName: "David",
    lastName: "Lee",
    email: "david.lee@email.com",
    phone: 7778889999
  },
  {
    id: 7,
    firstName: "Eve",
    lastName: "Garcia",
    email: "eve.garcia@email.com",
    phone: 2223334444
  },
  {
    id: 8,
    firstName: "Frank",
    lastName: "Davis",
    email: "frank.davis@email.com",
    phone: 6667778888
  },
  {
    id: 9,
    firstName: "Grace",
    lastName: "Wilson",
    email: "grace.wilson@email.com",
    phone: 9990001111
  },
  {
    id: 10,
    firstName: "Hank",
    lastName: "Miller",
    email: "hank.miller@email.com",
    phone: 3334445555
  },
  {
    id: 11,
    firstName: "Ivy",
    lastName: "Anderson",
    email: "ivy.anderson@email.com",
    phone: 6667778888
  },
  {
    id: 12,
    firstName: "Jack",
    lastName: "Taylor",
    email: "jack.taylor@email.com",
    phone: 9990001111
  },
  {
    id: 13,
    firstName: "Kate",
    lastName: "Moore",
    email: "kate.moore@email.com",
    phone: 2223334444
  },
  {
    id: 14,
    firstName: "Liam",
    lastName: "Jackson",
    email: "liam.jackson@email.com",
    phone: 5556667777
  },
  {
    id: 15,
    firstName: "Mia",
    lastName: "White",
    email: "mia.white@email.com",
    phone: 8889990000
  },
  {
    id: 16,
    firstName: "Noah",
    lastName: "Harris",
    email: "noah.harris@email.com",
    phone: 1112223333
  },
  {
    id: 17,
    firstName: "Olivia",
    lastName: "Martin",
    email: "olivia.martin@email.com",
    phone: 4445556666
  },
  {
    id: 18,
    firstName: "Peter",
    lastName: "Thompson",
    email: "peter.thompson@email.com",
    phone: 7778889999
  },
  {
    id: 19,
    firstName: "Quinn",
    lastName: "Garcia",
    email: "quinn.garcia@email.com",
    phone: 2223334444
  },
  {
    id: 20,
    firstName: "Rachel",
    lastName: "Lee",
    email: "rachel.lee@email.com",
    phone: 5556667777
  },
  {
    id: 21,
    firstName: "Sam",
    lastName: "Davis",
    email: "sam.davis@email.com",
    phone: 8889990000
  },
  {
    id: 22,
    firstName: "Taylor",
    lastName: "Wilson",
    email: "taylor.wilson@email.com",
    phone: 1112223333
  },
  {
    id: 23,
    firstName: "Uma",
    lastName: "Anderson",
    email: "uma.anderson@email.com",
    phone: 4445556666
  },
];

describe('Table Component', () => {
  beforeEach(() => {
    render(
      <Table
        columns={columns}
        rows={rows}
        defaultOrder={{ property: 'lastName', order: 'asc' }}
        textContent={{
          searchLabel: 'Rechercher',
          emptyTableText: 'Aucun employé',
          previousPageButtonLabel: 'Page précédente',
          nextPageButtonLabel: 'Page suivante'
        }}
      />
    );
  });

  it('should display correctly columns headers', () => {
    expect(screen.getByText('Prénom')).toBeInTheDocument();
    expect(screen.getByText('Nom de famille')).toBeInTheDocument();
    expect(screen.getByText('Téléphone')).toBeInTheDocument();
  });
  
  it('should display correctly rows', async () => {
    await waitFor(() => {
      expect(screen.getByText('Brown')).toBeInTheDocument();
      expect(screen.getByText('Jackson')).toBeInTheDocument();
      expect(screen.queryAllByText(/White/i)).toHaveLength(0);
    });
  });

  it('should toggle sorting order when clicking on column header',  () => {
    // Vérifier que les noms de famille sont triés par défaut en ASC
    const firstRowBeforeClick = screen.getAllByRole('row')[1]; // La première ligne après l'en-tête
    expect(firstRowBeforeClick.textContent).toMatch(/Anderson/i);
    
    // Trouver l'en-tête de la colonne "Nom" et cliquer dessus
    const lastNameHeader = screen.getByRole('button', { name: /nom de famille/i });
    fireEvent.click(lastNameHeader);

    // Vérifier que les noms de famille sont triés en DESC
    const firstRowAfterFirstClick = screen.getAllByRole('row')[1];
    expect(firstRowAfterFirstClick.textContent).toMatch(/Wilson/i); // Le premier lastName attendu en desc
  })

  it('should filter rows based on search input', () => {
    const searchInput = screen.getByLabelText('Rechercher');
    fireEvent.change(searchInput, { target: { value: 'John' } });
    
    expect(screen.getByText('John')).toBeInTheDocument();
    expect(screen.queryByText('Jane')).not.toBeInTheDocument();
    expect(screen.queryByText('Alice')).not.toBeInTheDocument();
  });

  it('should display empty table text when no rows match the search input', async () => {
    const searchInput = screen.getByLabelText('Rechercher');
    fireEvent.change(searchInput, { target: { value: 'Nonexistent' } });
    
    await waitFor(() => {
      expect(screen.getByText('Aucun employé')).toBeInTheDocument();
    })
    
  });

  it('should manage pagination', () => {
    const nextButton = screen.getByRole('button', { name: 'Page suivante' });
    fireEvent.click(nextButton);
    
    expect(screen.getByText(/Johnson/i)).toBeInTheDocument(); // Johnson is on the second page();
    expect(screen.queryAllByText(/Lee/i)).toHaveLength(2); // Lee is on the second page();
    expect(screen.queryByText(/Davis/i)).not.toBeInTheDocument(); // Davis is on the first page();
    
  });
});
describe('Table — rows received after the first render', () => {
  const base: User[] = [
    { id: 1, firstName: 'John', lastName: 'Doe', email: 'j@e.com', phone: 1 },
    { id: 2, firstName: 'Jane', lastName: 'Smith', email: 'ja@e.com', phone: 2 },
  ];

  it('displays rows added by the parent (data refetched after a creation)', () => {
    const { rerender } = render(<Table columns={columns} rows={base} />);
    expect(screen.queryByText('Zoé')).toBeNull();
    rerender(<Table columns={columns} rows={[...base, { id: 3, firstName: 'Zoé', lastName: 'Martin', email: 'z@e.com', phone: 3 }]} />);
    expect(screen.getByText('Zoé')).toBeTruthy();
  });

  it('starts empty, then shows the rows once loaded', () => {
    const { rerender } = render(<Table columns={columns} rows={[]} />);
    rerender(<Table columns={columns} rows={base} />);
    expect(screen.getByText('John')).toBeTruthy();
    expect(screen.getByText('Jane')).toBeTruthy();
  });

  it('removes rows deleted by the parent', () => {
    const { rerender } = render(<Table columns={columns} rows={base} />);
    rerender(<Table columns={columns} rows={[base[1]]} />);
    expect(screen.queryByText('John')).toBeNull();
    expect(screen.getByText('Jane')).toBeTruthy();
  });

  it('keeps the active search applied to the new rows', () => {
    const { container, rerender } = render(<Table columns={columns} rows={base} />);
    const input = container.querySelector('input[type="text"], input[type="search"], input:not([type])') as HTMLInputElement;
    fireEvent.change(input, { target: { value: 'smi' } });
    expect(screen.queryByText('John')).toBeNull();
    rerender(<Table columns={columns} rows={[...base, { id: 3, firstName: 'Paul', lastName: 'Smithson', email: 'p@e.com', phone: 3 }]} />);
    expect(screen.getByText('Paul')).toBeTruthy();
    expect(screen.queryByText('John')).toBeNull();
  });

  it('sorts the new rows with the active order', () => {
    const { container, rerender } = render(<Table columns={columns} rows={base} />);
    rerender(<Table columns={columns} rows={[...base, { id: 3, firstName: 'Adam', lastName: 'Z', email: 'a@e.com', phone: 3 }]} />);
    const firstCells = Array.from(container.querySelectorAll('tbody tr')).map(tr => tr.querySelector('td')?.textContent?.trim());
    expect(firstCells.slice(0, 3)).toEqual(['Adam', 'Jane', 'John']);
  });
});

describe('Table — range length selector', () => {
  it('is hidden when every row fits on the smallest page', () => {
    render(<Table columns={columns} rows={rows.slice(0, 3)} />);
    expect(screen.queryByText(/Show \d+ entries/)).toBeNull();
  });

  it('is shown when the rows exceed the smallest page', () => {
    render(<Table columns={columns} rows={rows} />);
    expect(screen.getByText('Show 10 entries')).toBeInTheDocument();
  });

  it('follows custom options: hidden at 5 rows when the smallest page is 5', () => {
    render(<Table columns={columns} rows={rows.slice(0, 5)} rangeLengthOptions={[5, 15]} />);
    expect(screen.queryByText(/Show \d+ entries/)).toBeNull();
  });
});

describe('Table — default row styles', () => {
  it('alternates the row colors on the whole cells, with white text and a whole-row hover', () => {
    render(<Table columns={columns} rows={rows} defaultOrder={{ property: 'firstName', order: 'asc' }} />);
    const [first, second] = screen.getAllByRole('row').filter((row) => row.hasAttribute('data-row'));
    expect(first).toHaveClass('group');
    // The colors are on the cell itself (not on a wrapper around its text): the whole cell is painted.
    const [firstCell] = within(first).getAllByRole('cell');
    const [secondCell] = within(second).getAllByRole('cell');
    expect(firstCell).toHaveClass('bg-gray-500', 'text-white', 'px-4', 'py-2', 'group-hover:bg-gray-200', 'group-hover:text-gray-900');
    expect(secondCell).toHaveClass('bg-gray-600');
    expect(firstCell.querySelector('div')).toBeNull();
  });
});

describe('Table — keyboard and screen readers', () => {
  it('sorts with the keyboard, says so with aria-sort, and keeps the focus on the header', async () => {
    const user = userEvent.setup();
    render(<Table columns={columns} rows={rows} defaultOrder={{ property: 'lastName', order: 'asc' }} />);
    const button = screen.getByRole('button', { name: 'Nom de famille' });
    const header = screen.getByRole('columnheader', { name: 'Nom de famille' });
    expect(header).toHaveAttribute('aria-sort', 'ascending');

    button.focus();
    await user.keyboard('{Enter}');

    expect(header).toHaveAttribute('aria-sort', 'descending');
    expect(button).toHaveFocus();
    expect(screen.getAllByRole('columnheader').filter((th) => th.hasAttribute('aria-sort'))).toHaveLength(1);
  });

  it('opens a focused row with Enter, but not when the key comes from inside a cell', async () => {
    const user = userEvent.setup();
    const onRowClick = vi.fn();
    const withLink: Column<User>[] = [{ ...columns[0], render: (value) => <a href="#profile">{value}</a> }];
    render(<Table columns={withLink} rows={rows.slice(0, 1)} onRowClick={onRowClick} />);
    const [, row] = screen.getAllByRole('row');

    row.focus();
    await user.keyboard('{Enter}');
    expect(onRowClick).toHaveBeenCalledExactlyOnceWith(rows[0]);

    onRowClick.mockClear();
    fireEvent.keyDown(screen.getByRole('link'), { key: 'Enter' });
    expect(onRowClick).not.toHaveBeenCalled();
  });

  it('leaves the rows out of the tab order without onRowClick', () => {
    render(<Table columns={columns} rows={rows} />);
    expect(screen.getAllByRole('row').some((row) => row.hasAttribute('tabindex'))).toBe(false);
  });

  it('names the pagination buttons with textContent and keeps the focus on the last page', async () => {
    const user = userEvent.setup();
    render(<Table columns={columns} rows={rows} textContent={{ nextPageButtonLabel: 'Page suivante' }} />);
    const next = screen.getByRole('button', { name: 'Page suivante' });
    expect(screen.getByRole('button', { name: 'Previous page' })).toHaveAttribute('aria-disabled', 'true');

    next.focus();
    while (next.getAttribute('aria-disabled') !== 'true') await user.keyboard('{Enter}');
    expect(next).toHaveFocus();
    const lastPage = screen.getByRole('button', { current: 'page' }).textContent;
    await user.keyboard('{Enter}');
    expect(screen.getByRole('button', { current: 'page' }).textContent).toBe(lastPage);
  });

  it('gives each search field its own label when two tables share a page', () => {
    render(<><Table columns={columns} rows={rows} /><Table columns={columns} rows={rows} /></>);
    const [first, second] = screen.getAllByLabelText('Search');
    expect(first.id).not.toBe(second.id);
  });

  it('shows the first custom option in the range selector', () => {
    render(<Table columns={columns} rows={rows} rangeLengthOptions={[5, 15]} />);
    expect(screen.getByText('Show 5 entries')).toBeInTheDocument();
  });
});
