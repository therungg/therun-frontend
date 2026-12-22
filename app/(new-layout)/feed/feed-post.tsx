import type { FeedItemKind } from '../../../types/feed.types';
import { BigCutPost } from './posts/big-cut';
import { DiedPost } from './posts/died';
import { FirstFinishPost } from './posts/first-finish';
import { GrindPost } from './posts/grind';
import { HistoryPost } from './posts/history';
import { HotGamePost } from './posts/hot-game';
import { MilestonePost } from './posts/milestone';
import { NearMissPost } from './posts/near-miss';
import { OldPbPost } from './posts/old-pb';
import { OnThisDayPost } from './posts/on-this-day';
import { PassedPost } from './posts/passed';
import { PbPost } from './posts/pb';
import { QuickPost } from './posts/quick';
import { QuizPost } from './posts/quiz';
import { RacePost } from './posts/race';
import { RevivedPost } from './posts/revived';
import type { PostProps } from './posts/shell';
import { SrcRunPost } from './posts/src-run';
import { WrPost } from './posts/wr';

const posts: Partial<
    Record<FeedItemKind, (props: PostProps) => React.ReactNode>
> = {
    pb: PbPost,
    src_run: SrcRunPost,
    died: DiedPost,
    near_miss: NearMissPost,
    wr: WrPost,
    quick: QuickPost,
    passed: PassedPost,
    first_finish: FirstFinishPost,
    big_cut: BigCutPost,
    old_pb: OldPbPost,
    milestone: MilestonePost,
    grind: GrindPost,
    race: RacePost,
    on_this_day: OnThisDayPost,
    history: HistoryPost,
    quiz: QuizPost,
    hot_game: HotGamePost,
    revived: RevivedPost,
};

export function hasPost(kind: string): boolean {
    return Object.hasOwn(posts, kind);
}

export function FeedPost(props: PostProps) {
    const Post = posts[props.item.kind];
    return Post ? <Post {...props} /> : null;
}
