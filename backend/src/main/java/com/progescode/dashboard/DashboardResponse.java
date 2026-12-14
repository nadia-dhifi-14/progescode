package com.progescode.dashboard;

import java.util.List;

import com.progescode.declaration.DeclarationResponse;

public record DashboardResponse(long clientCount, long toPrepareCount, long overdueCount, long dueThisWeekCount,
                                List<DeclarationResponse> upcoming) {
}
