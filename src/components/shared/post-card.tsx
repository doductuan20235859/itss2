"use client";
import Image from "next/image";
import Link from "next/link";
import { MessageCircle, ThumbsUp } from "lucide-react";
import { Avatar, DemoBadge, SaveButton } from "@/components/shared/common";
import { useDemo } from "@/features/demo/demo-provider";
import { getCategory } from "@/data/knowledge";
import { currency, displayDate } from "@/lib/format";
import type { CommunityPost } from "@/types/domain";

export function PostCard({ post }: { post: CommunityPost }) {
  const { state } = useDemo();
  const author = state.users.find((user) => user.id === post.authorId);
  return (
    <article className="post-card">
      {post.image && (
        <Link
          href={`/community/${post.slug}`}
          className="post-cover"
          aria-label={`Đọc bài: ${post.title}`}
        >
          <Image
            src={post.image}
            alt="Minh họa tình huống xe máy"
            width={360}
            height={240}
            unoptimized
            style={{ width: "100%", height: "100%", objectFit: "cover" }}
          />
        </Link>
      )}
      <div className="post-card-body">
        <div className="post-card-header">
          <div className="author-line">
            <Avatar user={author} small />
            <span>
              <strong>{author?.name ?? "Thành viên"}</strong>
              <small>{displayDate(post.createdAt)}</small>
            </span>
            {post.demo && <DemoBadge />}
          </div>
          <SaveButton type="post" id={post.id} compact />
        </div>
        <h3>
          <Link href={`/community/${post.slug}`}>{post.title}</Link>
        </h3>
        <p className="post-excerpt">{post.story}</p>
        <div className="post-card-tags">
          <Link
            href={`/community?category=${post.categoryId}`}
            className="pill orange"
          >
            {getCategory(post.categoryId).name}
          </Link>
          <span className="pill">{post.vehicleModel || post.vehicleType}</span>
        </div>
        <div className="post-card-footer">
          <span>
            <ThumbsUp size={13} />
            {post.helpful +
              state.helpful.filter((key) => key.endsWith(`:${post.id}`))
                .length}{" "}
            hữu ích
          </span>
          <span>
            <MessageCircle size={13} />
            {
              state.comments.filter((comment) => comment.postId === post.id)
                .length
            }
          </span>
          {post.cost !== null && (
            <span className="post-cost">
              {currency(post.cost)}
              {post.demo && " · demo"}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}
