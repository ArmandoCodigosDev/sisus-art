using Microsoft.AspNetCore.Mvc;
using SisusArt.Api.Models;
using SisusArt.Api.Services;

namespace SisusArt.Api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class LessonsController(LessonService lessonService) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<Lesson>>> GetAll()
    {
        var lessons = await lessonService.GetAllAsync();
        return Ok(lessons);
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<Lesson>> GetById(int id)
    {
        var lesson = await lessonService.GetByIdAsync(id);
        if (lesson is null) return NotFound();
        return Ok(lesson);
    }

    [HttpPost]
    public async Task<ActionResult<Lesson>> Create(Lesson lesson)
    {
        var createdId = await lessonService.CreateAsync(lesson);
        lesson.Id = createdId;
        return CreatedAtAction(nameof(GetById), new { id = createdId }, lesson);
    }

    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, Lesson lesson)
    {
        var updated = await lessonService.UpdateAsync(id, lesson);
        if (!updated) return NotFound();
        return NoContent();
    }

    [HttpDelete("{id:int}")]
    public async Task<IActionResult> Delete(int id)
    {
        var deleted = await lessonService.DeleteAsync(id);
        if (!deleted) return NotFound();
        return NoContent();
    }
}
