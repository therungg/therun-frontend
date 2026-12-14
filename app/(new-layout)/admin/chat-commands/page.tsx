import { getSession } from '~src/actions/session.action';
import Link from '~src/components/link';
import {
    type ChatCommandUsesFilter,
    getChatCommandsOverview,
    getChatCommandUses,
} from '~src/lib/admin-chat-commands';
import { confirmPermission } from '~src/rbac/confirm-permission';
import { COMMANDS } from '../../../../types/chat-commands.types';
import styles from '../admin.module.scss';
import local from './chat-commands.module.scss';
import { UnblockButton } from './unblock-button';

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

function first(v: string | string[] | undefined) {
    return Array.isArray(v) ? v[0] : v;
}

function linkTo(filter: ChatCommandUsesFilter) {
    const query = new URLSearchParams();
    if (filter.channel) query.set('channel', filter.channel);
    if (filter.chatter) query.set('chatter', filter.chatter);
    if (filter.command) query.set('command', filter.command);
    if (filter.failed) query.set('failed', 'true');
    if (filter.before) query.set('before', String(filter.before));
    return `/admin/chat-commands?${query}`;
}

export default async function ChatCommandsAdminPage(props: {
    searchParams: SearchParams;
}) {
    const user = await getSession();
    confirmPermission(user, 'moderate', 'admins');

    const params = await props.searchParams;
    const before = Number(first(params.before));
    const filter: ChatCommandUsesFilter = {
        channel: first(params.channel),
        chatter: first(params.chatter),
        command: first(params.command),
        failed: first(params.failed) === 'true',
        before: before > 0 ? before : undefined,
    };

    const [overview, uses] = await Promise.all([
        getChatCommandsOverview(user.id),
        getChatCommandUses(user.id, filter),
    ]);

    return (
        <div className={styles.pageWide}>
            <h1 className={styles.pageTitle}>Chat commands</h1>

            <div className={local.stats}>
                <div
                    className={local.stat}
                    title={overview.enabledUsernames.join(', ')}
                >
                    <div className={local.statValue}>
                        {overview.enabledChannels}
                    </div>
                    <div className={local.statLabel}>Channels with the bot</div>
                </div>
                <div className={local.stat}>
                    <div className={local.statValue}>{overview.uses24h}</div>
                    <div className={local.statLabel}>Commands, 24 hours</div>
                </div>
                <div className={local.stat}>
                    <div className={local.statValue}>{overview.failed24h}</div>
                    <div className={local.statLabel}>Failed, 24 hours</div>
                </div>
            </div>

            {overview.blocks.length > 0 && (
                <div className={`${styles.panel} ${local.section}`}>
                    <div className={styles.panelHeader}>
                        <h4 className={styles.panelTitle}>Blocked chatters</h4>
                    </div>
                    <div style={{ overflowX: 'auto' }}>
                        <table className={styles.table}>
                            <thead className={styles.tableHeader}>
                                <tr>
                                    <th>Chatter</th>
                                    <th>Channel</th>
                                    <th>When</th>
                                    <th></th>
                                </tr>
                            </thead>
                            <tbody className={styles.tableBody}>
                                {overview.blocks.map((block) => (
                                    <tr key={block.chatterTwitchId}>
                                        <td>{block.chatterLogin}</td>
                                        <td>{block.channel}</td>
                                        <td className={local.nowrap}>
                                            {new Date(
                                                block.createdAt,
                                            ).toLocaleString()}
                                        </td>
                                        <td>
                                            <UnblockButton
                                                chatterTwitchId={
                                                    block.chatterTwitchId
                                                }
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            <div className={`${styles.panel} ${local.section}`}>
                <div className={styles.panelHeader}>
                    <h4 className={styles.panelTitle}>
                        Busiest channels (24 hours)
                    </h4>
                </div>
                <div style={{ overflowX: 'auto' }}>
                    <table className={styles.table}>
                        <thead className={styles.tableHeader}>
                            <tr>
                                <th>Channel</th>
                                <th>Commands</th>
                                <th>Failed</th>
                            </tr>
                        </thead>
                        <tbody className={styles.tableBody}>
                            {overview.channels.map((channel) => (
                                <tr key={channel.username}>
                                    <td>
                                        <Link
                                            href={`/chat-commands/${channel.username}`}
                                        >
                                            {channel.username}
                                        </Link>
                                    </td>
                                    <td>{channel.uses24h}</td>
                                    <td>{channel.failed24h}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            <div className={styles.panel}>
                <div className={styles.panelHeader}>
                    <h4 className={styles.panelTitle}>Commands</h4>
                </div>
                <form className={local.filters} action="/admin/chat-commands">
                    <div>
                        <label className={styles.formLabel}>Channel</label>
                        <input
                            className={styles.formInput}
                            name="channel"
                            defaultValue={filter.channel}
                        />
                    </div>
                    <div>
                        <label className={styles.formLabel}>Chatter</label>
                        <input
                            className={styles.formInput}
                            name="chatter"
                            defaultValue={filter.chatter}
                        />
                    </div>
                    <div>
                        <label className={styles.formLabel}>Command</label>
                        <select
                            className={styles.select}
                            name="command"
                            defaultValue={filter.command ?? ''}
                        >
                            <option value="">All</option>
                            {COMMANDS.map((command) => (
                                <option key={command} value={command}>
                                    {command}
                                </option>
                            ))}
                        </select>
                    </div>
                    <label className={local.check}>
                        <input
                            type="checkbox"
                            name="failed"
                            value="true"
                            defaultChecked={filter.failed}
                        />
                        Failed only
                    </label>
                    <button type="submit" className={styles.btnPrimary}>
                        Filter
                    </button>
                </form>
                <div style={{ overflowX: 'auto' }}>
                    <table className={styles.table}>
                        <thead className={styles.tableHeader}>
                            <tr>
                                <th>Time</th>
                                <th>Channel</th>
                                <th>Chatter</th>
                                <th>Typed</th>
                                <th>Answer</th>
                                <th>Tagged</th>
                            </tr>
                        </thead>
                        <tbody className={styles.tableBody}>
                            {uses.items.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={6}
                                        style={{
                                            textAlign: 'center',
                                            padding: '2rem',
                                        }}
                                    >
                                        <span className={styles.noData}>
                                            No commands found.
                                        </span>
                                    </td>
                                </tr>
                            ) : (
                                uses.items.map((use) => (
                                    <tr key={use.id}>
                                        <td className={local.nowrap}>
                                            {new Date(
                                                use.createdAt,
                                            ).toLocaleString()}
                                        </td>
                                        <td>
                                            <Link
                                                href={linkTo({
                                                    ...filter,
                                                    channel: use.channel,
                                                    before: undefined,
                                                })}
                                            >
                                                {use.channel}
                                            </Link>
                                        </td>
                                        <td>
                                            <Link
                                                href={linkTo({
                                                    ...filter,
                                                    chatter: use.chatterLogin,
                                                    before: undefined,
                                                })}
                                            >
                                                {use.chatterLogin}
                                            </Link>
                                        </td>
                                        <td>
                                            !{use.command}
                                            {use.argument && ` ${use.argument}`}
                                        </td>
                                        <td
                                            className={
                                                use.replied
                                                    ? undefined
                                                    : local.failed
                                            }
                                        >
                                            {use.replied
                                                ? use.reply
                                                : use.error}
                                        </td>
                                        <td>{use.tagged}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                {uses.nextBefore !== null && (
                    <div className={local.footer}>
                        <Link
                            href={linkTo({
                                ...filter,
                                before: uses.nextBefore,
                            })}
                        >
                            Older
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
}
