package com.qlda.sontay.filter;

import com.qlda.sontay.service.auth.JwtService;
import com.qlda.sontay.utils.CacheUtil;
import jakarta.servlet.FilterChain;
import tech.jhipster.config.JHipsterProperties;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

@Component
@RequiredArgsConstructor
@Slf4j(topic = "CUSTOMIZE-REQUEST-FILTER ")

public class JwtAuthFilter extends OncePerRequestFilter {

    private final JwtService jwtService;

    private final CacheUtil cacheUtil;

    private final UserDetailsService userDetailsService;

    private final JHipsterProperties jHipsterProperties;

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain) throws ServletException, IOException {
        log.info("{} {}", request.getMethod(), request.getRequestURI());
//        if (request.getServletPath().equals("/api/authenticate") || request.getServletPath().startsWith("/api/v1/auth/")) {
//            filterChain.doFilter(request, response);
//            return;
//        }
        if(request.getServletPath().contains("/api/authenticate")){
            filterChain.doFilter(request,response);
            return;
        }
        final String authHeader = request.getHeader("Authorization");
        final String jwt;
        String userEmail = "";

        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            filterChain.doFilter(request, response);
            return;
        }
        jwt = authHeader.substring(7);
        try {
            userEmail = jwtService.extractUsername(jwt);
        } catch (io.jsonwebtoken.ExpiredJwtException e) {
            log.error("JWT token expired: {}", e.getMessage());
            response.setStatus(HttpServletResponse.SC_FORBIDDEN);
            return;
        }
        if (userEmail != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            UserDetails userDetails;
            if(this.cacheUtil.getMapTokenUserDetail().containsKey(jwt)){
                userDetails = this.cacheUtil.getMapTokenUserDetail().get(jwt);
            }else{
                userDetails = this.userDetailsService.loadUserByUsername(userEmail);
                this.cacheUtil.updateMapTokenUserDetail(jwt, userDetails);
            }


            if (jwtService.isValid(jwt, userDetails) /*&& isTokenValid*/) {
                UsernamePasswordAuthenticationToken authToken = new UsernamePasswordAuthenticationToken(
                    userDetails,
                    null,
                    userDetails.getAuthorities()
                );
                authToken.setDetails(
                    new WebAuthenticationDetailsSource().buildDetails(request)
                );
                SecurityContextHolder.getContext().setAuthentication(authToken);
            }
        }
        filterChain.doFilter(request, response);
    }

}
