package BuildBuddyAI.repository;

import BuildBuddyAI.entity.AiProvider;
import BuildBuddyAI.entity.ProjectComplexity;
import BuildBuddyAI.entity.ProjectPlan;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProjectPlanRepository extends JpaRepository<ProjectPlan, Long> {

    List<ProjectPlan> findByOwnerId(Long ownerId, Sort sort);

    Optional<ProjectPlan> findByIdAndOwnerId(Long id, Long ownerId);

    List<ProjectPlan> findTop5ByOwnerIdOrderByUpdatedAtDesc(Long ownerId);

    long countByOwnerId(Long ownerId);

    long countByOwnerIdAndSavedTrue(Long ownerId);

    long countByOwnerIdAndProvider(Long ownerId, AiProvider provider);

    long countByOwnerIdAndComplexity(Long ownerId, ProjectComplexity complexity);
}
