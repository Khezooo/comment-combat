import { GoodComment } from '@/types/game';

interface GoodCommentCardProps {
  comment: GoodComment;
}

export const GoodCommentCard = ({ comment }: GoodCommentCardProps) => {
  return (
    <div className="p-4 rounded-xl bg-friendly/10 border border-friendly/30">
      <div className="flex items-start gap-3">
        <div className="text-2xl">💙</div>
        <div className="flex-1">
          <p className="text-sm font-semibold text-friendly">{comment.author}</p>
          <p className="text-sm text-foreground/80">{comment.comment}</p>
        </div>
      </div>
    </div>
  );
};
