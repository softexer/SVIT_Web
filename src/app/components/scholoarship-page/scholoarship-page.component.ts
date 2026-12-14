import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule, NgForm } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialog } from "@angular/material/dialog"
import { HttpErrorResponse } from "@angular/common/http"
import { SVITCustomerService } from "src/app/services/svit-customer.service"
import { MatSnackBar } from "@angular/material/snack-bar"

interface StudentRegistration {
  studentName: string;
  fatherName: string;
  motherName: string;
  branch: string;
  collegeName: string;
  dateOfBirth: string;
  studentMobile: string;
  fatherMobile: string;
  email: string;
  doorNumber: string;
  street: string;
  landmark: string;
  village: string;
  mandal: string;
  district: string;
}

@Component({
  selector: 'app-scholoarship-page',
  templateUrl: './scholoarship-page.component.html',
  styleUrls: ['./scholoarship-page.component.css']
})
export class ScholoarshipPageComponent {
  readonly branches = ['MPC', 'BiPC', 'CEC', 'HEC', 'Other'];
  message = '';

  submittedAttempt: boolean = false;

  isSubmitting: boolean = false;

  today: string = new Date().toISOString().split('T')[0];
  successMessageTimeout: any;
  student: StudentRegistration = {
    studentName: '',
    fatherName: '',
    motherName: '',
    branch: '',
    collegeName: '',
    dateOfBirth: '',
    studentMobile: '',
    fatherMobile: '',
    email: '',
    doorNumber: '',
    street: '',
    landmark: '',
    village: '',
    mandal: '',
    district: '',
  };

  constructor(private router: Router,
    private dialog: MatDialog,
    private Customerservice: SVITCustomerService,
    private snackBar: MatSnackBar,
  ) { }

  ngOnInit(): void {
  }



  submitRegistration(form: NgForm): void {
    this.submittedAttempt = true;

    this.message = '';

    if (this.isSubmitting) {
      return;
    }

    if (form.invalid) {
      form.form.markAllAsTouched();
      this.message = 'Please complete all required fields with valid details.';
      return;
    }

    // Format DOB: YYYY-MM-DD to DDMMYYYY
    const dob = this.student.dateOfBirth
      ? this.student.dateOfBirth.split('-').reverse().join('')
      : '';

    // API Payload
    const apipayload = {

      studentName: (this.student.studentName || '').trim(),

      fatherName: (this.student.fatherName || '').trim(),

      motherName: (this.student.motherName || '').trim(),

      interBranch: this.student.branch,

      interCollegeName: (this.student.collegeName || '').trim(),

      dateOfBirth: dob,

      studentMobileNumber: (this.student.studentMobile || '').trim(),

      fatherMobileNumber: (this.student.fatherMobile || '').trim(),

      emailId: (this.student.email || '').trim(),

      doorNumber: (this.student.doorNumber || '').trim(),

      street: (this.student.street || '').trim(),

      landmark: (this.student.landmark || '').trim(),

      villageName: (this.student.village || '').trim(),

      mandal: (this.student.mandal || '').trim(),

      district: (this.student.district || '').trim()

    };

    console.log('Scholarship Registration Payload:', apipayload);

    this.isSubmitting = true;
    this.Customerservice.showLoader.next(true);

    this.Customerservice.ScholrshpReg(apipayload).subscribe(

      (posRes: any) => {

        this.Customerservice.showLoader.next(false);
        this.isSubmitting = false;

        console.log('Registration Response:', posRes);

        if (Number(posRes.response) === 3) {

          this.message = posRes.message || 'User signup successfully';

          // Clear all form fields and validation state
          form.resetForm();

          // Reset model values
          this.student = {
            studentName: '',
            fatherName: '',
            motherName: '',
            branch: '',
            collegeName: '',
            dateOfBirth: '',
            studentMobile: '',
            fatherMobile: '',
            email: '',
            doorNumber: '',
            street: '',
            landmark: '',
            village: '',
            mandal: '',
            district: ''
          };

          this.submittedAttempt = false;

          window.scrollTo({
            top: 0,
            behavior: 'smooth'
          });

          // Clear success message after 2 seconds
          if (this.successMessageTimeout) {
            clearTimeout(this.successMessageTimeout);
          }

          this.successMessageTimeout = setTimeout(() => {
            this.message = '';
            this.successMessageTimeout = null;
          }, 2000);

        } else {

          this.message = posRes.message || 'Registration failed. Please try again.';

        }

      },

      (err: HttpErrorResponse) => {

        this.Customerservice.showLoader.next(false);
        this.isSubmitting = false;

        console.error('Registration API Error:', err);

        this.message = err.error?.message || 'Unable to submit registration. Please try again.';

        this.openSnackBar(this.message, '');

      }

    );

  }

  openSnackBar(message: string, action: string) {
    this.snackBar.open(message, action, {
      duration: 3000,
      panelClass: "red-snackbar",
    });
  }
  downloadHallTicket(): void {
    // this.message = 'Submit your registration first to generate a hall ticket.';
    // document.getElementById('registration-form')?.scrollIntoView({ behavior: 'smooth' });
  }

}
