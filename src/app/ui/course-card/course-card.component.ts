import { Component, inject, input, output } from "@angular/core";
import { RouterLink } from "@angular/router";
import { Course } from "../../models/course.model";
import { CourseStore } from "../../store/course.store";

@Component({
  selector: "tms-course-card",
  standalone: true,
  imports: [RouterLink],
  templateUrl: "./course-card.component.html",
  styleUrl: "./course-card.component.scss",
})
export class CourseCardComponent {
  readonly store = inject(CourseStore);

  course = input.required<Course>();
  enrollClicked = output<Course>();

  onDelete(): void {
    this.store.deleteCourse(this.course().id);
  }
}