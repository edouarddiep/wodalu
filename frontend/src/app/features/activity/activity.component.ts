import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/auth/auth.service';
import { formatScoreValue } from '../../core/score/score-format.util';
import { FeedEntry, ScoreComment } from '../../core/social/social.model';
import { SocialService } from '../../core/social/social.service';
import { EmptyStateComponent } from '../../core/ui/empty-state/empty-state.component';

@Component({
  selector: 'app-activity',
  standalone: true,
  imports: [EmptyStateComponent, FormsModule],
  templateUrl: './activity.component.html',
  styleUrl: './activity.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ActivityComponent {
  private readonly socialService = inject(SocialService);
  private readonly authService = inject(AuthService);

  protected readonly entries = signal<FeedEntry[]>([]);
  protected readonly loading = signal(true);
  protected readonly error = signal(false);
  protected readonly expandedScoreId = signal<number | null>(null);
  protected readonly commentsByScore = signal<Record<number, ScoreComment[]>>({});
  protected readonly newCommentText = signal('');
  protected readonly currentUser = this.authService.currentUser;

  protected readonly formatValue = formatScoreValue;

  constructor() {
    this.load();
  }

  protected load(): void {
    this.socialService.feed(0, 30).subscribe({
      next: (page) => {
        this.loading.set(false);
        this.entries.set(page.content);
      },
      error: () => {
        this.loading.set(false);
        this.error.set(true);
      },
    });
  }

  protected toggleLike(entry: FeedEntry): void {
    const request = entry.likedByMe
      ? this.socialService.unlike(entry.score.id)
      : this.socialService.like(entry.score.id);
    request.subscribe(() => this.load());
  }

  protected toggleComments(entry: FeedEntry): void {
    const scoreId = entry.score.id;
    if (this.expandedScoreId() === scoreId) {
      this.expandedScoreId.set(null);
      return;
    }
    this.expandedScoreId.set(scoreId);
    this.refreshComments(scoreId);
  }

  protected submitComment(entry: FeedEntry): void {
    const text = this.newCommentText().trim();
    if (!text) {
      return;
    }
    this.socialService.addComment(entry.score.id, text).subscribe(() => {
      this.newCommentText.set('');
      this.refreshComments(entry.score.id);
      this.load();
    });
  }

  protected deleteComment(comment: ScoreComment): void {
    this.socialService.deleteComment(comment.id).subscribe(() => this.refreshComments(comment.scoreId));
  }

  protected canDeleteComment(comment: ScoreComment): boolean {
    const user = this.currentUser();
    if (!user) {
      return false;
    }
    return comment.authorId === user.id || user.role === 'ADMIN' || user.role === 'COACH';
  }

  protected blockAuthor(entry: FeedEntry): void {
    this.socialService.block(entry.score.userId).subscribe(() => this.load());
  }

  private refreshComments(scoreId: number): void {
    this.socialService
      .comments(scoreId)
      .subscribe((comments) => this.commentsByScore.update((map) => ({ ...map, [scoreId]: comments })));
  }
}
