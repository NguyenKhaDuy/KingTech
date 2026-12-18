package com.example.bookingapp.Repository;

import com.example.bookingapp.Entity.RefreshTokenEntity;
import com.example.bookingapp.Entity.UserEntity;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RefreshTokenRepository extends JpaRepository<RefreshTokenEntity, String> {
    RefreshTokenEntity findByTokenHash(String tokenHash);
    List<RefreshTokenEntity> findAllByUserEntity(UserEntity userEntity);
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("""
        SELECT r
        FROM RefreshTokenEntity r
        WHERE r.tokenHash = :tokenHash
        """)
    Optional<RefreshTokenEntity> findByTokenHashForUpdate(
            @Param("tokenHash") String tokenHash
    );
}
