using System.ComponentModel.DataAnnotations;
using TaskTrackerApp.Api.Enums;

namespace TaskTrackerApp.Api.DTOs;

public record MoveIssueRequest(
    [EnumDataType(typeof(IssueStatus))]
    IssueStatus NewStatus,
    double? PrevOrder,
    double? NextOrder);