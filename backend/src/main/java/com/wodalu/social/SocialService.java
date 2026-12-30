package com.wodalu.social;

import com.wodalu.movement.ScoreType;
import com.wodalu.score.CustomScoreTypeMapper;
import com.wodalu.score.Score;
import com.wodalu.score.ScoreRepository;
import com.wodalu.score.dto.ScoreDto;
import com.wodalu.social.dto.AddCommentRequest;
import com.wodalu.social.dto.BlockedMemberDto;
import com.wodalu.social.dto.FeedEntryDto;
import com.wodalu.social.dto.ScoreCommentDto;
import com.wodalu.user.AppUser;
import com.wodalu.user.AppUserRepository;
import com.wodalu.user.MemberBlock;
import com.wodalu.user.MemberBlockRepository;
import com.wodalu.user.Role;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class SocialService {

    private final ScoreRepository scoreRepository;
    private final ScoreCommentRepository scoreCommentRepository;
    private final ScoreLikeRepository scoreLikeRepository;
    private final MemberBlockRepository memberBlockRepository;
    private final AppUserRepository appUserRepository;

    public SocialService(ScoreRepository scoreRepository, ScoreCommentRepository scoreCommentRepository,
                          ScoreLikeRepository scoreLikeRepository, MemberBlockRepository memberBlockRepository,
                          AppUserRepository appUserRepository) {
        this.scoreRepository = scoreRepository;
        this.scoreCommentRepository = scoreCommentRepository;
        this.scoreLikeRepository = scoreLikeRepository;
        this.memberBlockRepository = memberBlockRepository;
        this.appUserRepository = appUserRepository;
    }

    @Transactional(readOnly = true)
    public Page<FeedEntryDto> feed(AppUser viewer, Pageable pageable) {
        Set<Long> blocked = blockedIdsFor(viewer);
        Page<Score> page = blocked.isEmpty()
                ? scoreRepository.findAllByOrderByIdDesc(pageable)
                : scoreRepository.findAllByUser_IdNotInOrderByIdDesc(blocked, pageable);

        List<Long> scoreIds = page.getContent().stream().map(Score::getId).toList();
        Map<Long, Long> likeCounts = scoreLikeRepository.findAllByScore_IdIn(scoreIds).stream()
                .collect(Collectors.groupingBy(like -> like.getScore().getId(), Collectors.counting()));
        Map<Long, Long> commentCounts = scoreCommentRepository.findAllByScore_IdInOrderByCreatedAtAsc(scoreIds).stream()
                .collect(Collectors.groupingBy(comment -> comment.getScore().getId(), Collectors.counting()));
        Set<Long> likedByMe = scoreLikeRepository.findAllByScore_IdIn(scoreIds).stream()
                .filter(like -> like.getUser().getId().equals(viewer.getId()))
                .map(like -> like.getScore().getId())
                .collect(Collectors.toSet());

        return page.map(score -> toFeedEntry(score, likeCounts, commentCounts, likedByMe));
    }

    @Transactional
    public void like(Long scoreId, AppUser user) {
        if (!scoreRepository.existsById(scoreId)) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Score introuvable");
        }
        if (!scoreLikeRepository.existsByScore_IdAndUser_Id(scoreId, user.getId())) {
            scoreLikeRepository.save(new ScoreLike(scoreRepository.getReferenceById(scoreId), user));
        }
    }

    @Transactional
    public void unlike(Long scoreId, AppUser user) {
        scoreLikeRepository.deleteByScore_IdAndUser_Id(scoreId, user.getId());
    }

    @Transactional(readOnly = true)
    public List<ScoreCommentDto> commentsForScore(Long scoreId, AppUser viewer) {
        Set<Long> blocked = blockedIdsFor(viewer);
        return scoreCommentRepository.findAllByScore_IdOrderByCreatedAtAsc(scoreId).stream()
                .filter(comment -> !blocked.contains(comment.getAuthor().getId()))
                .map(ScoreCommentDto::from)
                .toList();
    }

    @Transactional
    public ScoreCommentDto addComment(Long scoreId, AppUser author, AddCommentRequest request) {
        Score score = scoreRepository.findById(scoreId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Score introuvable"));
        ScoreComment comment = new ScoreComment(score, author, request.text().strip());
        return ScoreCommentDto.from(scoreCommentRepository.save(comment));
    }

    @Transactional
    public void deleteComment(Long commentId, AppUser requester) {
        ScoreComment comment = scoreCommentRepository.findById(commentId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Commentaire introuvable"));
        boolean isAuthor = comment.getAuthor().getId().equals(requester.getId());
        boolean isModerator = requester.getRole() == Role.ADMIN || requester.getRole() == Role.COACH;
        if (!isAuthor && !isModerator) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Vous ne pouvez pas supprimer ce commentaire");
        }
        scoreCommentRepository.delete(comment);
    }

    @Transactional(readOnly = true)
    public List<BlockedMemberDto> listBlocked(AppUser blocker) {
        return memberBlockRepository.findAllByBlocker_Id(blocker.getId()).stream()
                .map(memberBlock -> new BlockedMemberDto(memberBlock.getBlocked().getId(),
                        memberBlock.getBlocked().getDisplayName()))
                .toList();
    }

    @Transactional
    public void blockUser(AppUser blocker, Long blockedId) {
        if (blocker.getId().equals(blockedId)) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Impossible de se bloquer soi-même");
        }
        if (memberBlockRepository.existsByBlocker_IdAndBlocked_Id(blocker.getId(), blockedId)) {
            return;
        }
        AppUser blocked = appUserRepository.findById(blockedId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Utilisateur introuvable"));
        memberBlockRepository.save(new MemberBlock(blocker, blocked));
    }

    @Transactional
    public void unblockUser(AppUser blocker, Long blockedId) {
        memberBlockRepository.deleteByBlocker_IdAndBlocked_Id(blocker.getId(), blockedId);
    }

    private Set<Long> blockedIdsFor(AppUser viewer) {
        return memberBlockRepository.findAllByBlocker_Id(viewer.getId()).stream()
                .map(memberBlock -> memberBlock.getBlocked().getId())
                .collect(Collectors.toSet());
    }

    private FeedEntryDto toFeedEntry(Score score, Map<Long, Long> likeCounts, Map<Long, Long> commentCounts,
                                      Set<Long> likedByMe) {
        String label;
        ScoreType scoreType;
        if (score.getBlock() != null) {
            label = score.getBlock().getTitle();
            scoreType = score.getBlock().getScoreType();
        } else if (score.getBenchmark() != null) {
            label = score.getBenchmark().getName();
            scoreType = score.getBenchmark().getScoreType();
        } else {
            label = score.getCustomTitle();
            scoreType = CustomScoreTypeMapper.scoreTypeFor(score.getCustomFormat());
        }
        return new FeedEntryDto(ScoreDto.from(score, false), label, scoreType,
                likeCounts.getOrDefault(score.getId(), 0L), likedByMe.contains(score.getId()),
                commentCounts.getOrDefault(score.getId(), 0L));
    }
}
