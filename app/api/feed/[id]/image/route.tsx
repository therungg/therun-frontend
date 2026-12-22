import { ImageResponse } from 'next/og';
import { connection } from 'next/server';
import { runnerOf, where } from '~app/(new-layout)/feed/posts/text';
import { headline } from '~app/(new-layout)/feed/share';
import { getFeedItem } from '~src/lib/feed';

async function inline(url: string | null | undefined): Promise<string | null> {
    if (!url || url === 'noimage') return null;
    try {
        const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
        const type = res.headers.get('content-type') ?? '';
        if (!res.ok || !/image\/(png|jpe?g|gif)/.test(type)) return null;
        const body = Buffer.from(await res.arrayBuffer()).toString('base64');
        return `data:${type};base64,${body}`;
    } catch {
        return null;
    }
}

export async function GET(
    _request: Request,
    { params }: { params: Promise<{ id: string }> },
) {
    await connection();
    const { id } = await params;
    const item = /^\d{1,12}$/.test(id) ? await getFeedItem(Number(id)) : null;
    if (!item) return new Response('Not found', { status: 404 });

    const runner = runnerOf(item);
    const { value, text } = headline(item);
    const sentence = item.caption ?? text;
    const board = [item.game.display, where(item)].filter(Boolean).join(' · ');
    const [art, cover, avatar] = await Promise.all([
        inline(item.game.art),
        inline(item.game.image),
        inline(item.user?.picture),
    ]);
    const name = runner ?? item.game.display;

    return new ImageResponse(
        <div
            style={{
                display: 'flex',
                width: '100%',
                height: '100%',
                background: '#101113',
                color: '#f2f2f2',
                fontFamily: 'sans-serif',
            }}
        >
            <div
                style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    width: art || cover ? 720 : 1200,
                    padding: '56px 56px 48px',
                }}
            >
                <div style={{ display: 'flex', alignItems: 'center' }}>
                    {avatar ? (
                        <img
                            src={avatar}
                            alt=""
                            width={88}
                            height={88}
                            style={{ borderRadius: 44 }}
                        />
                    ) : (
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                width: 88,
                                height: 88,
                                borderRadius: 44,
                                background: '#3a3d44',
                                fontSize: 40,
                                fontWeight: 700,
                            }}
                        >
                            {name.charAt(0).toUpperCase()}
                        </div>
                    )}
                    <div
                        style={{
                            display: 'flex',
                            marginLeft: 24,
                            fontSize: 52,
                            fontWeight: 700,
                            maxWidth: art || cover ? 520 : 1000,
                            overflow: 'hidden',
                            whiteSpace: 'nowrap',
                            textOverflow: 'ellipsis',
                        }}
                    >
                        {name}
                    </div>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column' }}>
                    {value && (
                        <div
                            style={{
                                display: 'flex',
                                fontSize: value.length > 9 ? 104 : 140,
                                fontWeight: 800,
                                lineHeight: 1,
                                color:
                                    item.kind === 'wr' ? '#e6b422' : '#ffffff',
                            }}
                        >
                            {value}
                        </div>
                    )}
                    {sentence && (
                        <div
                            style={{
                                display: 'block',
                                marginTop: 20,
                                fontSize: 44,
                                lineHeight: 1.2,
                                color: '#d6d6d6',
                                lineClamp: 2,
                            }}
                        >
                            {sentence}
                        </div>
                    )}
                </div>
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        fontSize: 28,
                        color: '#9a9ca3',
                    }}
                >
                    <div
                        style={{
                            display: 'flex',
                            maxWidth: art || cover ? 440 : 900,
                            overflow: 'hidden',
                            whiteSpace: 'nowrap',
                            textOverflow: 'ellipsis',
                        }}
                    >
                        {board}
                    </div>
                    <div
                        style={{
                            display: 'flex',
                            color: '#3fb950',
                            fontWeight: 700,
                        }}
                    >
                        therun.gg
                    </div>
                </div>
            </div>
            {(art || cover) && (
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        width: 480,
                        height: 630,
                        background: '#1b1d21',
                    }}
                >
                    {art ? (
                        <img
                            src={art}
                            alt=""
                            width={480}
                            height={630}
                            style={{ objectFit: 'cover' }}
                        />
                    ) : (
                        cover && (
                            <img
                                src={cover}
                                alt=""
                                width={330}
                                height={440}
                                style={{ borderRadius: 12, objectFit: 'cover' }}
                            />
                        )
                    )}
                </div>
            )}
        </div>,
        {
            width: 1200,
            height: 630,
            headers: {
                'Cache-Control':
                    'public, s-maxage=3600, stale-while-revalidate=86400',
            },
        },
    );
}
