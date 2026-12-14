import Image from 'next/image';
import { getSession } from '~src/actions/session.action';
import Link from '~src/components/link';
import { userHref } from '~src/lib/user-href';
import { getPaginatedUsers } from '~src/lib/users';
import { confirmPermission } from '~src/rbac/confirm-permission';
import styles from '../admin.module.scss';
import local from './users.module.scss';

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

const PAGE_SIZE = 50;

function first(v: string | string[] | undefined) {
    return Array.isArray(v) ? v[0] : v;
}

function formatDate(iso: string) {
    return `${iso.slice(0, 16).replace('T', ' ')} UTC`;
}

export default async function UsersAdminPage(props: {
    searchParams: SearchParams;
}) {
    const user = await getSession();
    confirmPermission(user, 'moderate', 'roles');

    const params = await props.searchParams;
    const sort = first(params.sort) === 'createdAt' ? 'createdAt' : 'lastLogin';
    const dir = first(params.dir) === 'asc' ? 'asc' : 'desc';
    const page = Number(first(params.page)) || 1;
    const search = first(params.search) ?? '';

    const users = await getPaginatedUsers(
        page,
        PAGE_SIZE,
        search,
        '',
        user.id,
        sort,
        dir,
    );

    function linkTo(next: { sort: string; dir: string; page: number }) {
        const query = new URLSearchParams();
        query.set('sort', next.sort);
        query.set('dir', next.dir);
        if (search) query.set('search', search);
        if (next.page > 1) query.set('page', String(next.page));
        return `/admin/users?${query}`;
    }

    function sortHeader(column: 'createdAt' | 'lastLogin', label: string) {
        const active = sort === column;
        const nextDir = active && dir === 'desc' ? 'asc' : 'desc';
        return (
            <Link
                className={local.sortLink}
                href={linkTo({ sort: column, dir: nextDir, page: 1 })}
            >
                {label}
                {active && (dir === 'desc' ? ' ↓' : ' ↑')}
            </Link>
        );
    }

    return (
        <div className={styles.pageWide}>
            <h1 className={styles.pageTitle}>Users</h1>

            <div className={styles.panel}>
                <div className={styles.panelHeader}>
                    <h4 className={styles.panelTitle}>All users</h4>
                    <span className={styles.panelCount}>
                        {users.totalItems}
                    </span>
                </div>
                <form className={local.filters} action="/admin/users">
                    <input type="hidden" name="sort" value={sort} />
                    <input type="hidden" name="dir" value={dir} />
                    <input
                        className={styles.formInput}
                        name="search"
                        placeholder="Username"
                        defaultValue={search}
                    />
                    <button type="submit" className={styles.btnPrimary}>
                        Search
                    </button>
                </form>
                <div style={{ overflowX: 'auto' }}>
                    <table className={styles.table}>
                        <thead className={styles.tableHeader}>
                            <tr>
                                <th>User</th>
                                <th>{sortHeader('createdAt', 'Created')}</th>
                                <th>{sortHeader('lastLogin', 'Last seen')}</th>
                                <th>Roles</th>
                            </tr>
                        </thead>
                        <tbody className={styles.tableBody}>
                            {users.items.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={4}
                                        style={{
                                            textAlign: 'center',
                                            padding: '2rem',
                                        }}
                                    >
                                        <span className={styles.noData}>
                                            No users found.
                                        </span>
                                    </td>
                                </tr>
                            ) : (
                                users.items.map((row) => (
                                    <tr key={row.id}>
                                        <td>
                                            <Link
                                                className={local.user}
                                                href={userHref(row.username)}
                                            >
                                                {row.picture ? (
                                                    <Image
                                                        src={row.picture}
                                                        alt=""
                                                        width={28}
                                                        height={28}
                                                        className={local.avatar}
                                                        unoptimized
                                                    />
                                                ) : (
                                                    <span
                                                        className={
                                                            local.placeholder
                                                        }
                                                    />
                                                )}
                                                {row.username}
                                            </Link>
                                        </td>
                                        <td className={local.nowrap}>
                                            {row.createdAt ? (
                                                <span title={row.createdAt}>
                                                    {formatDate(row.createdAt)}
                                                </span>
                                            ) : (
                                                <span className={styles.noData}>
                                                    unknown
                                                </span>
                                            )}
                                        </td>
                                        <td className={local.nowrap}>
                                            {row.lastLogin ? (
                                                <span title={row.lastLogin}>
                                                    {formatDate(row.lastLogin)}
                                                </span>
                                            ) : (
                                                <span className={styles.noData}>
                                                    never
                                                </span>
                                            )}
                                        </td>
                                        <td>{row.roles.join(', ')}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                <div className={local.footer}>
                    {users.page > 1 && (
                        <Link
                            href={linkTo({ sort, dir, page: users.page - 1 })}
                        >
                            Previous
                        </Link>
                    )}
                    <span>
                        Page {users.page} of {users.totalPages}
                    </span>
                    {users.page < users.totalPages && (
                        <Link
                            href={linkTo({ sort, dir, page: users.page + 1 })}
                        >
                            Next
                        </Link>
                    )}
                </div>
            </div>
        </div>
    );
}
